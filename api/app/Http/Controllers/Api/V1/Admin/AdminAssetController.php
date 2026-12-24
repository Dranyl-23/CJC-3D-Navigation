<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UploadAssetRequest;
use App\Models\MediaAsset;
use App\Services\AuditLogger;
use App\Services\GovernanceGuard;
use App\Services\PublicCacheInvalidator;
use App\Support\DomainVocab;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class AdminAssetController extends Controller
{
    /** @var array<string, array{mime: string, maxBytes: int}> */
    private const ALLOWED_EXTENSIONS = [
        'glb' => ['mime' => 'model/gltf-binary', 'maxBytes' => 26_214_400],
        'png' => ['mime' => 'image/png', 'maxBytes' => 10_485_760],
        'webp' => ['mime' => 'image/webp', 'maxBytes' => 10_485_760],
        'jpg' => ['mime' => 'image/jpeg', 'maxBytes' => 10_485_760],
        'jpeg' => ['mime' => 'image/jpeg', 'maxBytes' => 10_485_760],
        'ktx2' => ['mime' => 'image/ktx2', 'maxBytes' => 15_728_640],
        'pdf' => ['mime' => 'application/pdf', 'maxBytes' => 10_485_760],
    ];

    public function __construct(
        private readonly AuditLogger $audit,
        private readonly GovernanceGuard $governance,
        private readonly PublicCacheInvalidator $cache,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = MediaAsset::query();
        if ($request->filled('entity_id')) {
            $query->where('entity_id', $request->string('entity_id'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        return response()->json($query->orderByDesc('created_at')->paginate(50));
    }

    public function store(UploadAssetRequest $request): JsonResponse
    {
        $data = $request->validated();
        /** @var UploadedFile $file */
        $file = $request->file('file');

        $ext = strtolower($file->getClientOriginalExtension());
        if (! isset(self::ALLOWED_EXTENSIONS[$ext])) {
            return response()->json([
                'message' => 'Unsupported file extension. Allowed formats: glb, png, webp, jpg, jpeg, ktx2, pdf.',
                'code' => 'UNSUPPORTED_ASSET_TYPE',
            ], 422);
        }

        $spec = self::ALLOWED_EXTENSIONS[$ext];
        $sizeBytes = (int) $file->getSize();
        if ($sizeBytes <= 0 || $sizeBytes > $spec['maxBytes']) {
            return response()->json([
                'message' => 'Uploaded asset exceeds the allowed file size limit for this format.',
                'code' => 'ASSET_SIZE_LIMIT_EXCEEDED',
            ], 422);
        }

        $realPath = $file->getRealPath();
        if (! $realPath || ! $this->hasValidMagicBytes($realPath, $ext)) {
            return response()->json([
                'message' => 'Uploaded file contents do not match the declared asset binary signature.',
                'code' => 'INVALID_FILE_SIGNATURE',
            ], 422);
        }

        $status = $data['status'] ?? 'draft';
        $confidence = $data['confidence'] ?? 'provisional';
        $this->governance->assertStatusAndConfidenceAllowed($request->user(), $status, $confidence);

        $assetId = 'asset-'.Str::uuid();
        $safeFileName = $assetId.'.'.$ext;
        $storedPath = Storage::disk('local')->putFileAs('campus-assets', $file, $safeFileName);

        $checksum = hash_file('sha256', $realPath) ?: '';
        $renderMode = $data['render_mode'] ?? ($ext === 'glb' ? 'glb' : ($ext === 'pdf' ? 'document' : 'image'));

        $asset = MediaAsset::create([
            'id' => $assetId,
            'entity_id' => $data['entity_id'] ?? null,
            'render_mode' => $renderMode,
            'file_path' => $storedPath,
            'original_filename' => Str::limit(basename($file->getClientOriginalName()), 240, ''),
            'mime_type' => $spec['mime'],
            'size_bytes' => $sizeBytes,
            'checksum' => $checksum,
            'version' => $data['version'] ?? '0.1.0',
            'source' => $data['source'] ?? 'admin_upload',
            'license' => $data['license'] ?? 'institutional_internal',
            'confidence' => $confidence,
            'status' => $status,
            'metadata_json' => $data['metadata_json'] ?? [],
            'uploaded_by' => $request->user()->id,
        ]);

        $this->audit->record(
            $request->user(),
            'asset.uploaded',
            'media_asset',
            $asset->id,
            null,
            $asset->toArray(),
            $request
        );

        if ($asset->status === 'published') {
            $this->cache->invalidateCampus();
        }

        return response()->json([
            'data' => $asset,
            'controlledUrl' => '/api/v1/assets/'.$asset->id.'/file',
        ], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $asset = MediaAsset::find($id);
        if (! $asset) {
            return response()->json(['message' => 'Asset not found.'], 404);
        }

        $data = $request->validate([
            'remote_url' => ['prohibited'],
            'file_path' => ['prohibited'],
            'entity_id' => ['nullable', 'string', 'max:64'],
            'version' => ['sometimes', 'string', 'max:64'],
            'source' => ['sometimes', 'string', 'max:255'],
            'license' => ['sometimes', 'string', 'max:120'],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
            'metadata_json' => ['nullable', 'array'],
        ]);

        $this->governance->assertStatusAndConfidenceAllowed(
            $request->user(),
            $data['status'] ?? null,
            $data['confidence'] ?? null,
            $asset->status,
            $asset->confidence
        );

        $before = $asset->toArray();
        $asset->fill($data);
        $asset->save();

        $this->audit->record($request->user(), 'asset.updated', 'media_asset', $asset->id, $before, $asset->fresh()->toArray(), $request);
        $this->cache->invalidateCampus();

        return response()->json(['data' => $asset->fresh()]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        if (! $request->user()->canPublish()) {
            return response()->json(['message' => 'Only reviewers or super-admins may delete assets.'], 403);
        }

        $asset = MediaAsset::find($id);
        if (! $asset) {
            return response()->json(['message' => 'Asset not found.'], 404);
        }

        $before = $asset->toArray();
        if ($asset->file_path && Storage::disk('local')->exists($asset->file_path)) {
            Storage::disk('local')->delete($asset->file_path);
        }

        $asset->delete();
        $this->audit->record($request->user(), 'asset.deleted', 'media_asset', $id, $before, null, $request);
        $this->cache->invalidateCampus();

        return response()->json(['message' => 'Asset deleted.']);
    }

    private function hasValidMagicBytes(string $path, string $ext): bool
    {
        $handle = @fopen($path, 'rb');
        if ($handle === false) {
            return false;
        }
        $header = fread($handle, 16) ?: '';
        fclose($handle);

        return match ($ext) {
            'glb' => str_starts_with($header, 'glTF'),
            'png' => str_starts_with($header, "\x89PNG\r\n\x1A\n"),
            'jpg', 'jpeg' => str_starts_with($header, "\xFF\xD8\xFF"),
            'webp' => strlen($header) >= 12 && substr($header, 0, 4) === 'RIFF' && substr($header, 8, 4) === 'WEBP',
            'pdf' => str_starts_with($header, '%PDF-'),
            'ktx2' => str_starts_with($header, "\xABKTX 20\xBB\r\n\x1A\n"),
            default => false,
        };
    }
}
