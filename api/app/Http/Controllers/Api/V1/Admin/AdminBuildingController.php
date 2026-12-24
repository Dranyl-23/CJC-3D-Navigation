<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpsertBuildingRequest;
use App\Models\Building;
use App\Services\AuditLogger;
use App\Services\GovernanceGuard;
use App\Services\PublicCacheInvalidator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AdminBuildingController extends Controller
{
    public function __construct(
        private readonly AuditLogger $audit,
        private readonly GovernanceGuard $governance,
        private readonly PublicCacheInvalidator $cache,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = Building::query()->with(['floors', 'entrances']);

        if ($request->filled('campus_id')) {
            $query->where('campus_id', $request->string('campus_id'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }
        if ($request->filled('confidence')) {
            $query->where('confidence', $request->string('confidence'));
        }

        $perPage = min(100, max(1, (int) $request->query('per_page', 25)));

        return response()->json($query->orderBy('name')->paginate($perPage));
    }

    public function show(string $id): JsonResponse
    {
        $building = Building::with(['floors.rooms', 'entrances', 'facilities'])->find($id);
        if (! $building) {
            return response()->json(['message' => 'Building not found.'], 404);
        }

        return response()->json(['data' => $building]);
    }

    public function store(UpsertBuildingRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['status'] = $data['status'] ?? 'draft';
        $data['confidence'] = $data['confidence'] ?? 'provisional';

        $this->governance->assertStatusAndConfidenceAllowed(
            $request->user(),
            $data['status'],
            $data['confidence']
        );

        $building = Building::create($data);

        $this->audit->record(
            $request->user(),
            'building.created',
            'building',
            $building->id,
            null,
            $building->toArray(),
            $request
        );

        if ($building->status === 'published') {
            $this->cache->invalidateCampus($building->campus_id);
        }

        return response()->json(['data' => $building], 201);
    }

    public function update(UpsertBuildingRequest $request, string $id): JsonResponse
    {
        $building = Building::find($id);
        if (! $building) {
            return response()->json(['message' => 'Building not found.'], 404);
        }

        $data = $request->validated();
        unset($data['id']);

        $this->governance->assertStatusAndConfidenceAllowed(
            $request->user(),
            $data['status'] ?? null,
            $data['confidence'] ?? null,
            $building->status,
            $building->confidence
        );

        $before = $building->toArray();
        $wasPublished = $building->status === 'published';

        $building->fill($data);
        $building->save();

        $this->audit->record(
            $request->user(),
            'building.updated',
            'building',
            $building->id,
            $before,
            $building->fresh()->toArray(),
            $request
        );

        if ($wasPublished || $building->status === 'published') {
            $this->cache->invalidateCampus($building->campus_id);
        }

        return response()->json(['data' => $building->fresh()]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        if (! $request->user()->canPublish()) {
            return response()->json(['message' => 'Only reviewers or super-admins may delete buildings.'], 403);
        }

        $building = Building::find($id);
        if (! $building) {
            return response()->json(['message' => 'Building not found.'], 404);
        }

        $before = $building->toArray();
        $campusId = $building->campus_id;
        $building->delete();

        $this->audit->record(
            $request->user(),
            'building.deleted',
            'building',
            $id,
            $before,
            null,
            $request
        );

        $this->cache->invalidateCampus($campusId);

        return response()->json(['message' => 'Building archived/soft-deleted.']);
    }
}
