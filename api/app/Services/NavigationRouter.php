<?php

namespace App\Services;

use App\Models\Building;
use App\Models\Campus;
use App\Models\Entrance;
use App\Models\Floor;
use App\Models\GraphVersion;
use App\Models\PathEdge;
use App\Models\PathNode;
use App\Models\Room;
use Illuminate\Support\Collection;
use Illuminate\Support\Str;

/**
 * Server-side weighted graph pathfinder implementing A* over local-meter campus coordinates.
 *
 * Guarantees:
 * - Never traverses unpublished (`draft`, `in_review`, `archived`) nodes or edges.
 * - Never traverses `staff_only` edges on public profiles.
 * - Strictly excludes `stairs` and non-verified-accessible edges on `step_free`.
 * - Refuses provisional edges unless `allowProvisionalPreview` is explicitly enabled.
 * - Never falls back to a straight line.
 */
class NavigationRouter
{
    /**
     * @param  array{
     *   campus: Campus,
     *   origin_entity_id: string|null,
     *   destination_entity_id: string|null,
     *   profile: string,
     *   allow_provisional_preview: bool,
     *   expected_graph_version?: int|null,
     *   is_authorized_staff?: bool
     * }  $params
     * @return array{httpStatus: int, payload: array<string, mixed>}
     */
    public function calculateRoute(array $params): array
    {
        /** @var Campus $campus */
        $campus = $params['campus'];
        $originId = $params['origin_entity_id'] ?? null;
        $destinationId = $params['destination_entity_id'] ?? null;
        $profile = $params['profile'] ?? 'standard_walking';
        $allowProvisional = (bool) ($params['allow_provisional_preview'] ?? false);
        $expectedVersion = $params['expected_graph_version'] ?? null;
        $isStaff = (bool) ($params['is_authorized_staff'] ?? false);

        $latestVersion = (int) (GraphVersion::where('campus_id', $campus->id)->max('version') ?? 1);

        if ($expectedVersion !== null && $expectedVersion !== $latestVersion) {
            return $this->failure(
                409,
                'STALE_GRAPH_VERSION',
                'Campus navigation map updated',
                "The campus routing graph has been updated to v{$latestVersion}. Reload map data and try again."
            );
        }

        if ($profile === 'staff_restricted' && ! $isStaff) {
            return $this->failure(
                403,
                'DESTINATION_INACCESSIBLE',
                'Staff profile requires authorization',
                'The staff-restricted routing profile is available only to authorized institutional accounts.'
            );
        }

        if (! $originId) {
            return $this->failure(
                422,
                'ORIGIN_MISSING',
                'Select a starting point',
                'Choose a campus building, entrance, or landmark as your starting point.'
            );
        }

        if (! $destinationId) {
            return $this->failure(
                404,
                'DESTINATION_UNKNOWN',
                'Destination not found',
                'Select a valid published campus destination.'
            );
        }

        $nodes = PathNode::where('campus_id', $campus->id)->published()->get()->keyBy('id');
        $edges = PathEdge::where('campus_id', $campus->id)->published()->get();

        $originNodes = $this->resolveEntityAccessNodes($campus->id, $originId, $nodes, $isStaff);
        $destNodes = $this->resolveEntityAccessNodes($campus->id, $destinationId, $nodes, $isStaff);

        if ($originNodes === []) {
            return $this->failure(
                422,
                'ORIGIN_MISSING',
                'Starting point has no published entrance node',
                'The selected origin is not yet connected to a published walkable path node.'
            );
        }

        if ($destNodes === []) {
            return $this->failure(
                404,
                'DESTINATION_UNKNOWN',
                'Destination has no published entrance node',
                'The selected destination is not yet published or connected to the walkable graph.'
            );
        }

        // First attempt under requested confidence & profile rules
        $best = $this->findBestPath($nodes, $edges, $originNodes, $destNodes, $profile, $allowProvisional);

        if ($best !== null) {
            return [
                'httpStatus' => 200,
                'payload' => $this->formatSuccess($campus->id, $latestVersion, $profile, $nodes, $best),
            ];
        }

        // Diagnose why no path was found (never fabricate a straight line!)
        if (! $allowProvisional) {
            $provisionalAttempt = $this->findBestPath($nodes, $edges, $originNodes, $destNodes, $profile, true);
            if ($provisionalAttempt !== null) {
                return $this->failure(
                    422,
                    'UNPUBLISHED_EDGES_ONLY',
                    'No verified route available yet',
                    'Walkable paths between these locations exist only as unverified provisional preview data and have not yet passed physical campus walk sign-off.'
                );
            }
        }

        if ($profile === 'step_free') {
            $standardAttempt = $this->findBestPath($nodes, $edges, $originNodes, $destNodes, 'standard_walking', $allowProvisional);
            if ($standardAttempt !== null) {
                return $this->failure(
                    422,
                    'DESTINATION_INACCESSIBLE',
                    'No verified step-free route available',
                    'Step-free accessibility has not been verified along all connecting segments between these locations.'
                );
            }
        }

        return $this->failure(
            422,
            'GRAPH_DISCONNECTED',
            'No walkable route connects these locations',
            'No published pedestrian path currently links the selected origin and destination.'
        );
    }

    /**
     * @param  Collection<string, PathNode>  $nodes
     * @return list<string>
     */
    private function resolveEntityAccessNodes(string $campusId, string $entityId, $nodes, bool $isStaff): array
    {
        if ($nodes->has($entityId)) {
            return [$entityId];
        }

        // Entrance ID
        $entrance = Entrance::where('id', $entityId)->published()->first();
        if ($entrance && $entrance->node_id && $nodes->has($entrance->node_id)) {
            return [$entrance->node_id];
        }

        // Room ID
        $room = Room::where('id', $entityId)->published()->first();
        if ($room) {
            if ($room->access_level !== 'public' && ! $isStaff) {
                return [];
            }
            if ($room->access_node_id && $nodes->has($room->access_node_id)) {
                return [$room->access_node_id];
            }
        }

        // Building ID -> published entrances + building entrance nodes
        $building = Building::where('campus_id', $campusId)->where('id', $entityId)->published()->first();
        if ($building) {
            $ids = [];
            $entrances = Entrance::where('building_id', $building->id)->published()->get();
            foreach ($entrances as $ent) {
                if ($ent->node_id && $nodes->has($ent->node_id)) {
                    $ids[] = $ent->node_id;
                }
            }

            foreach ($nodes as $node) {
                if ($node->building_id === $building->id && in_array($node->node_type, ['entrance', 'destination'], true)) {
                    $ids[] = $node->id;
                }
            }

            return array_values(array_unique($ids));
        }

        return [];
    }

    /**
     * @param  Collection<string, PathNode>  $nodes
     * @param  Collection<int, PathEdge>  $edges
     * @param  list<string>  $originNodeIds
     * @param  list<string>  $destNodeIds
     * @return array{nodeIds: list<string>, edges: list<PathEdge>, totalDistance: float}|null
     */
    private function findBestPath($nodes, $edges, array $originNodeIds, array $destNodeIds, string $profile, bool $allowProvisional): ?array
    {
        $adjacency = [];
        foreach ($edges as $edge) {
            if (! $this->isEdgeAllowed($edge, $nodes, $profile, $allowProvisional)) {
                continue;
            }
            $adjacency[$edge->from_node_id][] = ['to' => $edge->to_node_id, 'edge' => $edge];
            if ($edge->directionality === 'bidirectional') {
                $adjacency[$edge->to_node_id][] = ['to' => $edge->from_node_id, 'edge' => $edge];
            }
        }

        $best = null;
        foreach ($originNodeIds as $startId) {
            if (! $this->isNodeAllowed($nodes->get($startId), $allowProvisional)) {
                continue;
            }
            foreach ($destNodeIds as $goalId) {
                if (! $this->isNodeAllowed($nodes->get($goalId), $allowProvisional)) {
                    continue;
                }

                $candidate = $this->runAStar($nodes, $adjacency, $startId, $goalId);
                if ($candidate !== null && ($best === null || $candidate['totalDistance'] < $best['totalDistance'])) {
                    $best = $candidate;
                }
            }
        }

        return $best;
    }

    private function isNodeAllowed(?PathNode $node, bool $allowProvisional): bool
    {
        if (! $node || $node->status !== 'published') {
            return false;
        }
        if (! $allowProvisional && $node->confidence === 'provisional') {
            return false;
        }

        return true;
    }

    /**
     * @param  Collection<string, PathNode>  $nodes
     */
    private function isEdgeAllowed(PathEdge $edge, $nodes, string $profile, bool $allowProvisional): bool
    {
        if ($edge->status !== 'published' || $edge->distance_m <= 0) {
            return false;
        }

        if (! $allowProvisional && $edge->confidence === 'provisional') {
            return false;
        }

        if (! $this->isNodeAllowed($nodes->get($edge->from_node_id), $allowProvisional)) {
            return false;
        }

        if (! $this->isNodeAllowed($nodes->get($edge->to_node_id), $allowProvisional)) {
            return false;
        }

        $accessRule = $edge->access_rules_json['access'] ?? 'public';
        if ($accessRule !== 'public' && $profile !== 'staff_restricted') {
            return false;
        }

        if ($profile === 'step_free') {
            if ($edge->edge_type === 'stairs' || $edge->accessible !== 'yes') {
                return false;
            }
        }

        return true;
    }

    /**
     * @param  Collection<string, PathNode>  $nodes
     * @param  array<string, list<array{to: string, edge: PathEdge}>>  $adjacency
     * @return array{nodeIds: list<string>, edges: list<PathEdge>, totalDistance: float}|null
     */
    private function runAStar($nodes, array $adjacency, string $startId, string $goalId): ?array
    {
        if ($startId === $goalId) {
            return ['nodeIds' => [$startId], 'edges' => [], 'totalDistance' => 0.0];
        }

        $goal = $nodes->get($goalId);
        $open = [$startId => true];
        $cameFromNode = [];
        $cameFromEdge = [];
        $gScore = [$startId => 0.0];
        $fScore = [$startId => $this->euclidean($nodes->get($startId), $goal)];

        while ($open !== []) {
            $current = null;
            $lowestF = INF;
            foreach (array_keys($open) as $candidateId) {
                $score = $fScore[$candidateId] ?? INF;
                if ($score < $lowestF) {
                    $lowestF = $score;
                    $current = $candidateId;
                }
            }

            if ($current === null) {
                break;
            }

            if ($current === $goalId) {
                $nodeIds = [$current];
                $usedEdges = [];
                while (isset($cameFromNode[$current])) {
                    $usedEdges[] = $cameFromEdge[$current];
                    $current = $cameFromNode[$current];
                    $nodeIds[] = $current;
                }

                return [
                    'nodeIds' => array_reverse($nodeIds),
                    'edges' => array_reverse($usedEdges),
                    'totalDistance' => round((float) $gScore[$goalId], 2),
                ];
            }

            unset($open[$current]);

            foreach ($adjacency[$current] ?? [] as $neighbor) {
                $nextId = $neighbor['to'];
                /** @var PathEdge $edge */
                $edge = $neighbor['edge'];
                $tentativeG = ($gScore[$current] ?? INF) + (float) $edge->distance_m;

                if ($tentativeG < ($gScore[$nextId] ?? INF)) {
                    $cameFromNode[$nextId] = $current;
                    $cameFromEdge[$nextId] = $edge;
                    $gScore[$nextId] = $tentativeG;
                    $fScore[$nextId] = $tentativeG + $this->euclidean($nodes->get($nextId), $goal);
                    $open[$nextId] = true;
                }
            }
        }

        return null;
    }

    private function euclidean(PathNode $a, PathNode $b): float
    {
        return sqrt(
            ($a->x - $b->x) ** 2 +
            ($a->y - $b->y) ** 2 +
            ($a->z - $b->z) ** 2
        );
    }

    /**
     * @param  Collection<string, PathNode>  $nodes
     * @param  array{nodeIds: list<string>, edges: list<PathEdge>, totalDistance: float}  $best
     * @return array<string, mixed>
     */
    private function formatSuccess(string $campusId, int $graphVersion, string $profile, $nodes, array $best): array
    {
        $polyline = [];
        $floorIds = [];
        foreach ($best['nodeIds'] as $nodeId) {
            /** @var PathNode $node */
            $node = $nodes->get($nodeId);
            $polyline[] = [
                'x' => (float) $node->x,
                'y' => (float) $node->y,
                'z' => (float) $node->z,
                'buildingId' => $node->building_id,
                'floorId' => $node->floor_id,
            ];
            if ($node->floor_id) {
                $floorIds[] = $node->floor_id;
            }
        }

        $floorsById = $floorIds !== []
            ? Floor::whereIn('id', array_unique($floorIds))->get()->keyBy('id')
            : collect();

        $instructions = [];
        $floorTransitions = [];
        $stepNum = 1;
        $startNode = $nodes->get($best['nodeIds'][0]);

        $instructions[] = [
            'step' => $stepNum++,
            'text' => "Start at {$startNode->label}.",
            'distanceM' => 0,
            'floorId' => $startNode->floor_id,
        ];

        $rankMap = ['provisional' => 0, 'owner_confirmed' => 1, 'survey_verified' => 2];
        $lowestRank = $rankMap[$startNode->confidence] ?? 0;
        $containsProvisional = $startNode->confidence === 'provisional';
        $hasUnverifiedAccessibility = false;

        foreach ($best['edges'] as $idx => $edge) {
            $fromNode = $nodes->get($best['nodeIds'][$idx]);
            $toNode = $nodes->get($best['nodeIds'][$idx + 1]);

            foreach ([$edge->confidence, $toNode->confidence] as $conf) {
                if (($rankMap[$conf] ?? 0) < $lowestRank) {
                    $lowestRank = $rankMap[$conf] ?? 0;
                }
                if ($conf === 'provisional') {
                    $containsProvisional = true;
                }
            }

            if ($edge->accessible !== 'yes') {
                $hasUnverifiedAccessibility = true;
            }

            $distRounded = (int) max(1, round((float) $edge->distance_m));
            $bearing = $this->compassBearing($fromNode, $toNode);
            $pathLabel = $edge->label ?: $edge->edge_type;

            if ($fromNode->floor_id && $toNode->floor_id && $fromNode->floor_id !== $toNode->floor_id) {
                $fromFloorName = $floorsById->get($fromNode->floor_id)?->name ?? $fromNode->floor_id;
                $toFloorName = $floorsById->get($toNode->floor_id)?->name ?? $toNode->floor_id;
                $floorTransitions[] = [
                    'fromFloorId' => $fromNode->floor_id,
                    'toFloorId' => $toNode->floor_id,
                    'fromFloorLabel' => $fromFloorName,
                    'toFloorLabel' => $toFloorName,
                    'connectorType' => $edge->edge_type,
                ];
                $text = "Take {$edge->edge_type} from {$fromFloorName} to {$toFloorName} ({$distRounded} m).";
            } elseif ($edge->edge_type === 'crossing') {
                $text = "Cross {$pathLabel} toward {$toNode->label} ({$distRounded} m).";
            } elseif ($edge->edge_type === 'doorway') {
                $text = "Pass through {$pathLabel} to {$toNode->label} ({$distRounded} m).";
            } else {
                $text = "Head {$bearing} along {$pathLabel} toward {$toNode->label} ({$distRounded} m).";
            }

            $instructions[] = [
                'step' => $stepNum++,
                'text' => $text,
                'distanceM' => round((float) $edge->distance_m, 2),
                'floorId' => $toNode->floor_id,
            ];
        }

        $endNode = $nodes->get($best['nodeIds'][count($best['nodeIds']) - 1]);
        $instructions[] = [
            'step' => $stepNum,
            'text' => "Arrive at {$endNode->label}.",
            'distanceM' => 0,
            'floorId' => $endNode->floor_id,
        ];

        $warnings = [];
        if ($containsProvisional) {
            $warnings[] = 'Provisional preview route: one or more path segments have not been physically walked and verified on campus yet.';
        }
        if ($profile === 'standard_walking' && $hasUnverifiedAccessibility) {
            $warnings[] = 'Standard walking route may include stairs or segments without verified step-free accessibility.';
        }

        $lowestConfidence = match ($lowestRank) {
            2 => 'survey_verified',
            1 => 'owner_confirmed',
            default => 'provisional',
        };

        return [
            'ok' => true,
            'routeId' => 'rt-'.Str::uuid(),
            'campusId' => $campusId,
            'graphVersion' => $graphVersion,
            'profile' => $profile,
            'orderedNodeIds' => $best['nodeIds'],
            'orderedEdgeIds' => array_map(static fn (PathEdge $e): string => $e->id, $best['edges']),
            'polylineLocalM' => $polyline,
            'totalDistanceM' => $best['totalDistance'],
            'instructions' => $instructions,
            'floorTransitions' => $floorTransitions,
            'warnings' => $warnings,
            'confidenceSummary' => [
                'lowestConfidence' => $lowestConfidence,
                'containsProvisional' => $containsProvisional,
            ],
        ];
    }

    private function compassBearing(PathNode $from, PathNode $to): string
    {
        $dx = $to->x - $from->x;
        $dz = $to->z - $from->z;
        if (abs($dx) < 0.01 && abs($dz) < 0.01) {
            return 'ahead';
        }

        // Campus scene convention: +X = East, +Z = South (camera looks north toward -Z)
        $angle = rad2deg(atan2($dx, -$dz));
        if ($angle < 0) {
            $angle += 360;
        }

        $dirs = ['north', 'northeast', 'east', 'southeast', 'south', 'southwest', 'west', 'northwest'];
        $idx = (int) round($angle / 45) % 8;

        return $dirs[$idx];
    }

    /** @return array{httpStatus: int, payload: array<string, mixed>} */
    private function failure(int $status, string $code, string $title, string $message): array
    {
        return [
            'httpStatus' => $status,
            'payload' => [
                'ok' => false,
                'code' => $code,
                'title' => $title,
                'message' => $message,
            ],
        ];
    }
}
