<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Building;
use App\Models\Entrance;
use App\Services\AuditLogger;
use App\Services\GovernanceGuard;
use App\Services\PublicCacheInvalidator;
use App\Support\DomainVocab;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class AdminEntranceController extends Controller
{
    public function __construct(
        private readonly AuditLogger $audit,
        private readonly GovernanceGuard $governance,
        private readonly PublicCacheInvalidator $cache,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = Entrance::query();
        if ($request->filled('building_id')) {
            $query->where('building_id', $request->string('building_id'));
        }

        return response()->json($query->orderBy('building_id')->orderBy('name')->paginate(50));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'id' => ['sometimes', 'string', 'max:64', 'regex:/^[a-z0-9\-_]+$/i'],
            'building_id' => ['required', 'string', 'exists:buildings,id'],
            'name' => ['required', 'string', 'max:160'],
            'node_id' => ['nullable', 'string', 'exists:path_nodes,id'],
            'local_x' => ['sometimes', 'numeric', 'between:-10000,10000'],
            'local_y' => ['sometimes', 'numeric', 'between:-500,500'],
            'local_z' => ['sometimes', 'numeric', 'between:-10000,10000'],
            'access_type' => ['sometimes', 'string', Rule::in(DomainVocab::ENTRANCE_ACCESS_TYPES)],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
            'confirm_route_impact' => ['sometimes', 'boolean'],
        ]);

        $data['status'] = $data['status'] ?? 'draft';
        $data['confidence'] = $data['confidence'] ?? 'provisional';
        $confirmed = (bool) ($data['confirm_route_impact'] ?? false);
        unset($data['confirm_route_impact']);

        $this->governance->assertStatusAndConfidenceAllowed($request->user(), $data['status'], $data['confidence']);
        $affectsPublished = $data['status'] === 'published';
        $this->governance->assertRouteImpactConfirmed($request->user(), $affectsPublished, $confirmed);

        $building = Building::findOrFail($data['building_id']);

        $entrance = DB::transaction(function () use ($data, $building, $request, $affectsPublished): Entrance {
            $entrance = Entrance::create($data);
            $this->audit->record($request->user(), 'entrance.created', 'entrance', $entrance->id, null, $entrance->toArray(), $request);

            if ($affectsPublished) {
                $gv = $this->governance->bumpGraphVersion($building->campus_id, $request->user(), "Published entrance {$entrance->name}");
                $this->audit->record($request->user(), 'graph.published', 'graph_version', (string) $gv->id, null, $gv->toArray(), $request);
            }

            return $entrance;
        });

        $this->cache->invalidateCampus($building->campus_id);

        return response()->json(['data' => $entrance], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $entrance = Entrance::with('building')->find($id);
        if (! $entrance) {
            return response()->json(['message' => 'Entrance not found.'], 404);
        }

        $data = $request->validate([
            'name' => ['sometimes', 'string', 'max:160'],
            'node_id' => ['nullable', 'string', 'exists:path_nodes,id'],
            'local_x' => ['sometimes', 'numeric', 'between:-10000,10000'],
            'local_y' => ['sometimes', 'numeric', 'between:-500,500'],
            'local_z' => ['sometimes', 'numeric', 'between:-10000,10000'],
            'access_type' => ['sometimes', 'string', Rule::in(DomainVocab::ENTRANCE_ACCESS_TYPES)],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
            'confirm_route_impact' => ['sometimes', 'boolean'],
        ]);

        $confirmed = (bool) ($data['confirm_route_impact'] ?? false);
        unset($data['confirm_route_impact']);

        $targetStatus = $data['status'] ?? $entrance->status;
        $this->governance->assertStatusAndConfidenceAllowed(
            $request->user(),
            $data['status'] ?? null,
            $data['confidence'] ?? null,
            $entrance->status,
            $entrance->confidence
        );

        $affectsPublished = $entrance->status === 'published' || $targetStatus === 'published';
        $this->governance->assertRouteImpactConfirmed($request->user(), $affectsPublished, $confirmed);

        $before = $entrance->toArray();
        DB::transaction(function () use ($entrance, $data, $before, $request, $affectsPublished): void {
            $entrance->fill($data);
            $entrance->save();
            $this->audit->record($request->user(), 'entrance.updated', 'entrance', $entrance->id, $before, $entrance->fresh()->toArray(), $request);

            if ($affectsPublished && $entrance->building) {
                $gv = $this->governance->bumpGraphVersion($entrance->building->campus_id, $request->user(), "Updated published entrance {$entrance->name}");
                $this->audit->record($request->user(), 'graph.published', 'graph_version', (string) $gv->id, null, $gv->toArray(), $request);
            }
        });

        $this->cache->invalidateCampus($entrance->building?->campus_id);

        return response()->json(['data' => $entrance->fresh()]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        $entrance = Entrance::with('building')->find($id);
        if (! $entrance) {
            return response()->json(['message' => 'Entrance not found.'], 404);
        }

        $confirmed = (bool) $request->boolean('confirm_route_impact', false);
        $affectsPublished = $entrance->status === 'published';
        $this->governance->assertRouteImpactConfirmed($request->user(), $affectsPublished, $confirmed);

        if (! $request->user()->canPublish()) {
            return response()->json(['message' => 'Only reviewers or super-admins may delete entrances.'], 403);
        }

        $before = $entrance->toArray();
        $campusId = $entrance->building?->campus_id;

        DB::transaction(function () use ($entrance, $before, $id, $campusId, $request, $affectsPublished): void {
            $entrance->delete();
            $this->audit->record($request->user(), 'entrance.deleted', 'entrance', $id, $before, null, $request);
            if ($affectsPublished && $campusId) {
                $gv = $this->governance->bumpGraphVersion($campusId, $request->user(), "Removed published entrance {$id}");
                $this->audit->record($request->user(), 'graph.published', 'graph_version', (string) $gv->id, null, $gv->toArray(), $request);
            }
        });

        $this->cache->invalidateCampus($campusId);

        return response()->json(['message' => 'Entrance deleted.']);
    }
}
