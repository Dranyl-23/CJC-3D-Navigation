<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\BuildingResource;
use App\Http\Resources\CampusResource;
use App\Http\Resources\FacilityResource;
use App\Http\Resources\FloorResource;
use App\Http\Resources\MediaAssetManifestResource;
use App\Models\Building;
use App\Models\Campus;
use App\Models\Facility;
use App\Models\GraphVersion;
use App\Models\MediaAsset;
use App\Models\Room;
use App\Services\PublicCacheInvalidator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class PublicCampusController extends Controller
{
    public function __construct(private readonly PublicCacheInvalidator $cache) {}

    public function campusMap(Request $request, string $slug): JsonResponse
    {
        $campus = Campus::where('slug', $slug)->published()->first();
        if (! $campus) {
            return response()->json(['message' => 'Campus not found.'], 404);
        }

        $payload = Cache::remember($this->cache->mapKey($campus->slug), now()->addMinutes(5), function () use ($campus, $request): array {
            $buildings = Building::where('campus_id', $campus->id)
                ->published()
                ->with([
                    'floors' => static fn ($q) => $q->published()->orderBy('level_index')->with([
                        'rooms' => static fn ($rq) => $rq->published()->publicAccess()->orderBy('room_code'),
                    ]),
                    'entrances' => static fn ($q) => $q->published(),
                ])
                ->orderBy('name')
                ->get();

            $facilities = Facility::where('campus_id', $campus->id)
                ->published()
                ->orderBy('name')
                ->get();

            $publishedBuildingIds = $buildings->pluck('id')->all();
            $assets = MediaAsset::published()
                ->whereIn('entity_id', $publishedBuildingIds)
                ->orderBy('id')
                ->get();

            $graphVersion = (int) (GraphVersion::where('campus_id', $campus->id)->max('version') ?? 1);

            return [
                'campus' => (new CampusResource($campus))->resolve($request),
                'buildings' => BuildingResource::collection($buildings)->resolve($request),
                'facilities' => FacilityResource::collection($facilities)->resolve($request),
                'manifest' => [
                    'manifest_version' => '0.4.0-api',
                    'campus_slug' => $campus->slug,
                    'generated_at' => now()->toIso8601String(),
                    'assets' => MediaAssetManifestResource::collection($assets)->resolve($request),
                ],
                'graphVersion' => $graphVersion,
            ];
        });

        return response()
            ->json($payload)
            ->header('X-Graph-Version', (string) $payload['graphVersion']);
    }

    public function buildings(Request $request): JsonResponse
    {
        $campusSlug = (string) $request->query('campus', 'cor-jesu-college');
        $campus = Campus::where('slug', $campusSlug)->published()->first();
        if (! $campus) {
            return response()->json(['message' => 'Campus not found.'], 404);
        }

        $buildings = Building::where('campus_id', $campus->id)
            ->published()
            ->with([
                'floors' => static fn ($q) => $q->published()->orderBy('level_index'),
                'entrances' => static fn ($q) => $q->published(),
            ])
            ->orderBy('name')
            ->get();

        return response()->json([
            'campusSlug' => $campus->slug,
            'data' => BuildingResource::collection($buildings)->resolve($request),
        ]);
    }

    public function showBuilding(Request $request, string $id): JsonResponse
    {
        $building = Building::where('id', $id)
            ->published()
            ->whereHas('campus', static fn ($q) => $q->published())
            ->with([
                'floors' => static fn ($q) => $q->published()->orderBy('level_index')->with([
                    'rooms' => static fn ($rq) => $rq->published()->publicAccess()->orderBy('room_code'),
                ]),
                'entrances' => static fn ($q) => $q->published(),
            ])
            ->first();

        if (! $building) {
            return response()->json(['message' => 'Building not found.'], 404);
        }

        return response()->json([
            'data' => (new BuildingResource($building))->resolve($request),
        ]);
    }

    public function buildingFloors(Request $request, string $id): JsonResponse
    {
        $building = Building::where('id', $id)
            ->published()
            ->whereHas('campus', static fn ($q) => $q->published())
            ->first();

        if (! $building) {
            return response()->json(['message' => 'Building not found.'], 404);
        }

        $floors = $building->floors()
            ->published()
            ->with([
                'rooms' => static fn ($q) => $q->published()->publicAccess()->orderBy('room_code'),
            ])
            ->orderBy('level_index')
            ->get();

        return response()->json([
            'buildingId' => $building->id,
            'data' => FloorResource::collection($floors)->resolve($request),
        ]);
    }

    public function search(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'q' => ['required', 'string', 'min:1', 'max:100'],
            'campus' => ['sometimes', 'string', 'max:120'],
            'limit' => ['sometimes', 'integer', 'min:1', 'max:50'],
        ]);

        $campusSlug = $validated['campus'] ?? 'cor-jesu-college';
        $limit = (int) ($validated['limit'] ?? 20);
        $needle = mb_strtolower(trim($validated['q']));

        $campus = Campus::where('slug', $campusSlug)->published()->first();
        if (! $campus) {
            return response()->json(['message' => 'Campus not found.'], 404);
        }

        $results = [];

        // 1. Published buildings (name, code, aliases, category)
        $buildings = Building::where('campus_id', $campus->id)->published()->get();
        foreach ($buildings as $building) {
            $haystack = mb_strtolower(implode(' ', array_merge(
                [$building->name, (string) $building->code, (string) $building->category_label],
                $building->aliases_json ?? []
            )));

            if (str_contains($haystack, $needle)) {
                $results[] = [
                    'id' => $building->id,
                    'entityType' => 'building',
                    'title' => $building->name,
                    'subtitle' => $building->category_label ?? 'Campus Building',
                    'code' => $building->code ?? '',
                    'buildingId' => $building->id,
                    'floorId' => null,
                    'confidence' => $building->confidence,
                    'categoryLabel' => $building->category_label ?? $building->category,
                ];
            }
        }

        // 2. Published public rooms inside published floors of published buildings
        $rooms = Room::published()
            ->publicAccess()
            ->whereHas('floor', static fn ($fq) => $fq->published()->whereHas(
                'building',
                static fn ($bq) => $bq->published()->where('campus_id', $campus->id)
            ))
            ->with('floor.building')
            ->where(static function ($query) use ($needle): void {
                $like = '%'.$needle.'%';
                $query->whereRaw('LOWER(name) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(room_code) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(category) LIKE ?', [$like]);
            })
            ->limit($limit)
            ->get();

        foreach ($rooms as $room) {
            $results[] = [
                'id' => $room->id,
                'entityType' => 'room',
                'title' => "{$room->room_code} — {$room->name}",
                'subtitle' => "{$room->floor->building->name} · {$room->floor->name}",
                'code' => $room->room_code,
                'buildingId' => $room->floor->building_id,
                'floorId' => $room->floor_id,
                'confidence' => $room->confidence,
                'categoryLabel' => $room->category,
            ];
        }

        // 3. Published facilities
        $facilities = Facility::where('campus_id', $campus->id)
            ->published()
            ->with('building')
            ->where(static function ($query) use ($needle): void {
                $like = '%'.$needle.'%';
                $query->whereRaw('LOWER(name) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(category) LIKE ?', [$like])
                    ->orWhereRaw('LOWER(COALESCE(description, "")) LIKE ?', [$like]);
            })
            ->limit($limit)
            ->get();

        foreach ($facilities as $facility) {
            $results[] = [
                'id' => $facility->id,
                'entityType' => 'facility',
                'title' => $facility->name,
                'subtitle' => $facility->building?->name ?? $campus->name,
                'code' => strtoupper(substr($facility->category, 0, 6)),
                'buildingId' => $facility->building_id ?? '',
                'floorId' => $facility->floor_id,
                'confidence' => $facility->confidence,
                'categoryLabel' => $facility->category,
            ];
        }

        return response()->json([
            'query' => $validated['q'],
            'count' => min(count($results), $limit),
            'results' => array_slice($results, 0, $limit),
        ]);
    }

    public function manifest(Request $request): JsonResponse
    {
        $campusSlug = (string) $request->query('campus', 'cor-jesu-college');
        $campus = Campus::where('slug', $campusSlug)->published()->first();
        if (! $campus) {
            return response()->json(['message' => 'Campus not found.'], 404);
        }

        $manifest = Cache::remember($this->cache->manifestKey($campus->slug), now()->addMinutes(5), function () use ($campus, $request): array {
            $publishedBuildingIds = Building::where('campus_id', $campus->id)->published()->pluck('id')->all();
            $assets = MediaAsset::published()
                ->whereIn('entity_id', $publishedBuildingIds)
                ->orderBy('id')
                ->get();

            return [
                'manifest_version' => '0.4.0-api',
                'campus_slug' => $campus->slug,
                'generated_at' => now()->toIso8601String(),
                'assets' => MediaAssetManifestResource::collection($assets)->resolve($request),
            ];
        });

        return response()->json($manifest);
    }

    public function serveAssetFile(Request $request, string $id): StreamedResponse|JsonResponse
    {
        $asset = MediaAsset::find($id);
        if (! $asset || ! $asset->file_path) {
            return response()->json(['message' => 'Asset file not found.'], 404);
        }

        $user = $request->user('sanctum');
        if ($asset->status !== 'published' && ! ($user && $user->hasPermission('admin.read'))) {
            return response()->json(['message' => 'Asset file not found.'], 404);
        }

        if (! Storage::disk('local')->exists($asset->file_path)) {
            return response()->json(['message' => 'Stored file missing.'], 404);
        }

        return Storage::disk('local')->response(
            $asset->file_path,
            basename($asset->file_path),
            [
                'Content-Type' => $asset->mime_type,
                'X-Content-Type-Options' => 'nosniff',
                'Cache-Control' => $asset->status === 'published' ? 'public, max-age=31536000, immutable' : 'private, no-store',
                'ETag' => '"'.$asset->checksum.'"',
            ]
        );
    }
}
