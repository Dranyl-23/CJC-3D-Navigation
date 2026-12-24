<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpsertPathEdgeRequest;
use App\Http\Requests\Admin\UpsertPathNodeRequest;
use App\Models\Entrance;
use App\Models\GraphVersion;
use App\Models\PathEdge;
use App\Models\PathNode;
use App\Services\AuditLogger;
use App\Services\GovernanceGuard;
use App\Services\PublicCacheInvalidator;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class AdminGraphController extends Controller
{
    public function __construct(
        private readonly AuditLogger $audit,
        private readonly GovernanceGuard $governance,
        private readonly PublicCacheInvalidator $cache,
    ) {}

    public function nodes(Request $request): JsonResponse
    {
        $query = PathNode::query();
        if ($request->filled('campus_id')) {
            $query->where('campus_id', $request->string('campus_id'));
        }
        if ($request->filled('building_id')) {
            $query->where('building_id', $request->string('building_id'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }

        return response()->json($query->orderBy('id')->paginate(100));
    }

    public function storeNode(UpsertPathNodeRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['status'] = $data['status'] ?? 'draft';
        $data['confidence'] = $data['confidence'] ?? 'provisional';
        $confirmed = (bool) ($data['confirm_route_impact'] ?? false);
        $summary = $data['change_summary'] ?? 'Published new path node';
        unset($data['confirm_route_impact'], $data['change_summary']);

        $this->governance->assertStatusAndConfidenceAllowed($request->user(), $data['status'], $data['confidence']);
        $affectsPublished = $data['status'] === 'published';
        $this->governance->assertRouteImpactConfirmed($request->user(), $affectsPublished, $confirmed);

        $node = DB::transaction(function () use ($data, $request, $affectsPublished, $summary): PathNode {
            $node = PathNode::create($data);
            $this->audit->record($request->user(), 'path_node.created', 'path_node', $node->id, null, $node->toArray(), $request);

            if ($affectsPublished) {
                $gv = $this->governance->bumpGraphVersion($node->campus_id, $request->user(), $summary);
                $this->audit->record($request->user(), 'graph.published', 'graph_version', (string) $gv->id, null, $gv->toArray(), $request);
            }

            return $node;
        });

        $this->cache->invalidateCampus($node->campus_id);

        return response()->json(['data' => $node], 201);
    }

    public function updateNode(UpsertPathNodeRequest $request, string $id): JsonResponse
    {
        $node = PathNode::find($id);
        if (! $node) {
            return response()->json(['message' => 'Path node not found.'], 404);
        }

        $data = $request->validated();
        $confirmed = (bool) ($data['confirm_route_impact'] ?? false);
        $summary = $data['change_summary'] ?? "Updated published path node {$id}";
        unset($data['id'], $data['confirm_route_impact'], $data['change_summary']);

        $targetStatus = $data['status'] ?? $node->status;
        $this->governance->assertStatusAndConfidenceAllowed(
            $request->user(),
            $data['status'] ?? null,
            $data['confidence'] ?? null,
            $node->status,
            $node->confidence
        );

        $affectsPublished = $node->status === 'published' || $targetStatus === 'published';
        $this->governance->assertRouteImpactConfirmed($request->user(), $affectsPublished, $confirmed);

        $before = $node->toArray();
        DB::transaction(function () use ($node, $data, $before, $request, $affectsPublished, $summary): void {
            $node->fill($data);
            $node->save();
            $this->audit->record($request->user(), 'path_node.updated', 'path_node', $node->id, $before, $node->fresh()->toArray(), $request);

            if ($affectsPublished) {
                $gv = $this->governance->bumpGraphVersion($node->campus_id, $request->user(), $summary);
                $this->audit->record($request->user(), 'graph.published', 'graph_version', (string) $gv->id, null, $gv->toArray(), $request);
            }
        });

        $this->cache->invalidateCampus($node->campus_id);

        return response()->json(['data' => $node->fresh()]);
    }

    public function destroyNode(Request $request, string $id): JsonResponse
    {
        $node = PathNode::find($id);
        if (! $node) {
            return response()->json(['message' => 'Path node not found.'], 404);
        }

        // Prevent orphaned edges or entrances per docs/campus-data-dictionary.md
        $hasEdges = PathEdge::where('from_node_id', $id)->orWhere('to_node_id', $id)->exists();
        $hasEntrances = Entrance::where('node_id', $id)->exists();
        if ($hasEdges || $hasEntrances) {
            return response()->json([
                'message' => 'Cannot delete path node while referenced by path edges or entrances.',
                'code' => 'NODE_IN_USE',
            ], 409);
        }

        $confirmed = (bool) $request->boolean('confirm_route_impact', false);
        $affectsPublished = $node->status === 'published';
        $this->governance->assertRouteImpactConfirmed($request->user(), $affectsPublished, $confirmed);

        if (! $request->user()->canPublish()) {
            return response()->json(['message' => 'Only reviewers or super-admins may delete path nodes.'], 403);
        }

        $before = $node->toArray();
        $campusId = $node->campus_id;

        DB::transaction(function () use ($node, $before, $id, $campusId, $request, $affectsPublished): void {
            $node->delete();
            $this->audit->record($request->user(), 'path_node.deleted', 'path_node', $id, $before, null, $request);
            if ($affectsPublished) {
                $gv = $this->governance->bumpGraphVersion($campusId, $request->user(), "Deleted published path node {$id}");
                $this->audit->record($request->user(), 'graph.published', 'graph_version', (string) $gv->id, null, $gv->toArray(), $request);
            }
        });

        $this->cache->invalidateCampus($campusId);

        return response()->json(['message' => 'Path node deleted.']);
    }

    public function edges(Request $request): JsonResponse
    {
        $query = PathEdge::query();
        if ($request->filled('campus_id')) {
            $query->where('campus_id', $request->string('campus_id'));
        }
        if ($request->filled('status')) {
            $query->where('status', $request->string('status'));
        }
        if ($request->filled('confidence')) {
            $query->where('confidence', $request->string('confidence'));
        }

        return response()->json($query->orderBy('id')->paginate(100));
    }

    public function storeEdge(UpsertPathEdgeRequest $request): JsonResponse
    {
        $data = $request->validated();
        $data['status'] = $data['status'] ?? 'draft';
        $data['confidence'] = $data['confidence'] ?? 'provisional';
        $data['directionality'] = $data['directionality'] ?? 'bidirectional';
        $data['accessible'] = $data['accessible'] ?? 'unknown';
        $data['access_rules_json'] = $data['access_rules_json'] ?? ['access' => 'public'];
        $confirmed = (bool) ($data['confirm_route_impact'] ?? false);
        $summary = $data['change_summary'] ?? 'Published new path edge';
        unset($data['confirm_route_impact'], $data['change_summary']);

        $this->governance->assertStatusAndConfidenceAllowed($request->user(), $data['status'], $data['confidence']);
        $affectsPublished = $data['status'] === 'published';
        $this->governance->assertRouteImpactConfirmed($request->user(), $affectsPublished, $confirmed);

        $edge = DB::transaction(function () use ($data, $request, $affectsPublished, $summary): PathEdge {
            $edge = PathEdge::create($data);
            $this->audit->record($request->user(), 'path_edge.created', 'path_edge', $edge->id, null, $edge->toArray(), $request);

            if ($affectsPublished) {
                $gv = $this->governance->bumpGraphVersion($edge->campus_id, $request->user(), $summary);
                $this->audit->record($request->user(), 'graph.published', 'graph_version', (string) $gv->id, null, $gv->toArray(), $request);
            }

            return $edge;
        });

        $this->cache->invalidateCampus($edge->campus_id);

        return response()->json(['data' => $edge], 201);
    }

    public function updateEdge(UpsertPathEdgeRequest $request, string $id): JsonResponse
    {
        $edge = PathEdge::find($id);
        if (! $edge) {
            return response()->json(['message' => 'Path edge not found.'], 404);
        }

        $data = $request->validated();
        $confirmed = (bool) ($data['confirm_route_impact'] ?? false);
        $summary = $data['change_summary'] ?? "Updated published path edge {$id}";
        unset($data['id'], $data['confirm_route_impact'], $data['change_summary']);

        // Re-check stairs/accessibility invariant across merged state
        $mergedType = $data['edge_type'] ?? $edge->edge_type;
        $mergedAccessible = $data['accessible'] ?? $edge->accessible;
        if ($mergedType === 'stairs' && $mergedAccessible === 'yes') {
            return response()->json([
                'message' => 'A stairs edge cannot be marked as step-free accessible=yes.',
                'errors' => ['accessible' => ['A stairs edge cannot be marked as step-free accessible=yes.']],
            ], 422);
        }

        $targetStatus = $data['status'] ?? $edge->status;
        $this->governance->assertStatusAndConfidenceAllowed(
            $request->user(),
            $data['status'] ?? null,
            $data['confidence'] ?? null,
            $edge->status,
            $edge->confidence
        );

        $affectsPublished = $edge->status === 'published' || $targetStatus === 'published';
        $this->governance->assertRouteImpactConfirmed($request->user(), $affectsPublished, $confirmed);

        $before = $edge->toArray();
        DB::transaction(function () use ($edge, $data, $before, $request, $affectsPublished, $summary): void {
            $edge->fill($data);
            $edge->save();
            $this->audit->record($request->user(), 'path_edge.updated', 'path_edge', $edge->id, $before, $edge->fresh()->toArray(), $request);

            if ($affectsPublished) {
                $gv = $this->governance->bumpGraphVersion($edge->campus_id, $request->user(), $summary);
                $this->audit->record($request->user(), 'graph.published', 'graph_version', (string) $gv->id, null, $gv->toArray(), $request);
            }
        });

        $this->cache->invalidateCampus($edge->campus_id);

        return response()->json(['data' => $edge->fresh()]);
    }

    public function destroyEdge(Request $request, string $id): JsonResponse
    {
        $edge = PathEdge::find($id);
        if (! $edge) {
            return response()->json(['message' => 'Path edge not found.'], 404);
        }

        $confirmed = (bool) $request->boolean('confirm_route_impact', false);
        $affectsPublished = $edge->status === 'published';
        $this->governance->assertRouteImpactConfirmed($request->user(), $affectsPublished, $confirmed);

        if (! $request->user()->canPublish()) {
            return response()->json(['message' => 'Only reviewers or super-admins may delete path edges.'], 403);
        }

        $before = $edge->toArray();
        $campusId = $edge->campus_id;

        DB::transaction(function () use ($edge, $before, $id, $campusId, $request, $affectsPublished): void {
            $edge->delete();
            $this->audit->record($request->user(), 'path_edge.deleted', 'path_edge', $id, $before, null, $request);
            if ($affectsPublished) {
                $gv = $this->governance->bumpGraphVersion($campusId, $request->user(), "Deleted published path edge {$id}");
                $this->audit->record($request->user(), 'graph.published', 'graph_version', (string) $gv->id, null, $gv->toArray(), $request);
            }
        });

        $this->cache->invalidateCampus($campusId);

        return response()->json(['message' => 'Path edge deleted.']);
    }

    public function versions(Request $request): JsonResponse
    {
        $query = GraphVersion::query()->with('publisher:id,name,email');
        if ($request->filled('campus_id')) {
            $query->where('campus_id', $request->string('campus_id'));
        }

        return response()->json($query->orderByDesc('version')->paginate(25));
    }
}
