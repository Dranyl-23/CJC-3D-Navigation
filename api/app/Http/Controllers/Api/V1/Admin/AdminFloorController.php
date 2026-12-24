<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Building;
use App\Models\Floor;
use App\Services\AuditLogger;
use App\Services\GovernanceGuard;
use App\Services\PublicCacheInvalidator;
use App\Support\DomainVocab;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminFloorController extends Controller
{
    public function __construct(
        private readonly AuditLogger $audit,
        private readonly GovernanceGuard $governance,
        private readonly PublicCacheInvalidator $cache,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = Floor::query()->with('rooms');
        if ($request->filled('building_id')) {
            $query->where('building_id', $request->string('building_id'));
        }

        return response()->json($query->orderBy('building_id')->orderBy('level_index')->paginate(50));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'id' => ['sometimes', 'string', 'max:64', 'regex:/^[a-z0-9\-_]+$/i'],
            'building_id' => ['required', 'string', 'exists:buildings,id'],
            'level_index' => ['required', 'integer', 'between:-5,60'],
            'name' => ['required', 'string', 'max:120'],
            'elevation_m' => ['sometimes', 'numeric', 'between:-50,300'],
            'floorplan_asset_id' => ['nullable', 'string', 'exists:media_assets,id'],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
        ]);

        $data['status'] = $data['status'] ?? 'draft';
        $data['confidence'] = $data['confidence'] ?? 'provisional';
        $this->governance->assertStatusAndConfidenceAllowed($request->user(), $data['status'], $data['confidence']);

        if (Floor::where('building_id', $data['building_id'])->where('level_index', $data['level_index'])->exists()) {
            return response()->json(['message' => 'A floor with this level_index already exists in the building.'], 422);
        }

        $floor = Floor::create($data);
        $this->audit->record($request->user(), 'floor.created', 'floor', $floor->id, null, $floor->toArray(), $request);

        $building = Building::find($floor->building_id);
        if ($building) {
            $this->cache->invalidateCampus($building->campus_id);
        }

        return response()->json(['data' => $floor], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $floor = Floor::find($id);
        if (! $floor) {
            return response()->json(['message' => 'Floor not found.'], 404);
        }

        $data = $request->validate([
            'level_index' => ['sometimes', 'integer', 'between:-5,60'],
            'name' => ['sometimes', 'string', 'max:120'],
            'elevation_m' => ['sometimes', 'numeric', 'between:-50,300'],
            'floorplan_asset_id' => ['nullable', 'string', 'exists:media_assets,id'],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
        ]);

        $this->governance->assertStatusAndConfidenceAllowed(
            $request->user(),
            $data['status'] ?? null,
            $data['confidence'] ?? null,
            $floor->status,
            $floor->confidence
        );

        $before = $floor->toArray();
        $floor->fill($data);
        $floor->save();

        $this->audit->record($request->user(), 'floor.updated', 'floor', $floor->id, $before, $floor->fresh()->toArray(), $request);
        $this->cache->invalidateCampus($floor->building?->campus_id);

        return response()->json(['data' => $floor->fresh()]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        if (! $request->user()->canPublish()) {
            return response()->json(['message' => 'Only reviewers or super-admins may delete floors.'], 403);
        }

        $floor = Floor::with('building')->find($id);
        if (! $floor) {
            return response()->json(['message' => 'Floor not found.'], 404);
        }

        $before = $floor->toArray();
        $campusId = $floor->building?->campus_id;
        $floor->delete();

        $this->audit->record($request->user(), 'floor.deleted', 'floor', $id, $before, null, $request);
        $this->cache->invalidateCampus($campusId);

        return response()->json(['message' => 'Floor deleted.']);
    }
}
