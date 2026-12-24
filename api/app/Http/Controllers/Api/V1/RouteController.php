<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\CalculateRouteRequest;
use App\Models\Campus;
use App\Services\NavigationRouter;
use Illuminate\Http\JsonResponse;

class RouteController extends Controller
{
    public function __construct(private readonly NavigationRouter $router) {}

    public function store(CalculateRouteRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $campusSlug = $validated['campus_slug'] ?? 'cor-jesu-college';
        $campus = Campus::where('slug', $campusSlug)->published()->first();

        if (! $campus) {
            return response()->json([
                'ok' => false,
                'code' => 'DESTINATION_UNKNOWN',
                'title' => 'Campus not found',
                'message' => 'The requested campus could not be found.',
            ], 404);
        }

        $user = $request->user('sanctum');
        $isStaff = $user !== null && $user->hasPermission('admin.read');

        $result = $this->router->calculateRoute([
            'campus' => $campus,
            'origin_entity_id' => $validated['origin_entity_id'] ?? null,
            'destination_entity_id' => $validated['destination_entity_id'] ?? null,
            'profile' => $validated['profile'] ?? 'standard_walking',
            'allow_provisional_preview' => (bool) ($validated['allow_provisional_preview'] ?? false),
            'expected_graph_version' => $validated['expected_graph_version'] ?? null,
            'is_authorized_staff' => $isStaff,
        ]);

        $response = response()->json($result['payload'], $result['httpStatus']);
        if (($result['payload']['ok'] ?? false) === true && isset($result['payload']['graphVersion'])) {
            $response->header('X-Graph-Version', (string) $result['payload']['graphVersion']);
        }

        return $response;
    }
}
