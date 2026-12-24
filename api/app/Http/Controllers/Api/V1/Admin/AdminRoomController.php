<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Floor;
use App\Models\Room;
use App\Services\AuditLogger;
use App\Services\GovernanceGuard;
use App\Services\PublicCacheInvalidator;
use App\Support\DomainVocab;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminRoomController extends Controller
{
    public function __construct(
        private readonly AuditLogger $audit,
        private readonly GovernanceGuard $governance,
        private readonly PublicCacheInvalidator $cache,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = Room::query();
        if ($request->filled('floor_id')) {
            $query->where('floor_id', $request->string('floor_id'));
        }

        return response()->json($query->orderBy('room_code')->paginate(50));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'id' => ['sometimes', 'string', 'max:64', 'regex:/^[a-z0-9\-_]+$/i'],
            'floor_id' => ['required', 'string', 'exists:floors,id'],
            'room_code' => ['required', 'string', 'max:64'],
            'name' => ['required', 'string', 'max:160'],
            'category' => ['sometimes', 'string', 'max:64'],
            'description' => ['nullable', 'string', 'max:2000'],
            'access_level' => ['sometimes', 'string', Rule::in(DomainVocab::ACCESS_LEVELS)],
            'access_node_id' => ['nullable', 'string', 'exists:path_nodes,id'],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
        ]);

        $data['status'] = $data['status'] ?? 'draft';
        $data['confidence'] = $data['confidence'] ?? 'provisional';
        $this->governance->assertStatusAndConfidenceAllowed($request->user(), $data['status'], $data['confidence']);

        $room = Room::create($data);
        $this->audit->record($request->user(), 'room.created', 'room', $room->id, null, $room->toArray(), $request);

        $floor = Floor::with('building')->find($room->floor_id);
        $this->cache->invalidateCampus($floor?->building?->campus_id);

        return response()->json(['data' => $room], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $room = Room::with('floor.building')->find($id);
        if (! $room) {
            return response()->json(['message' => 'Room not found.'], 404);
        }

        $data = $request->validate([
            'room_code' => ['sometimes', 'string', 'max:64'],
            'name' => ['sometimes', 'string', 'max:160'],
            'category' => ['sometimes', 'string', 'max:64'],
            'description' => ['nullable', 'string', 'max:2000'],
            'access_level' => ['sometimes', 'string', Rule::in(DomainVocab::ACCESS_LEVELS)],
            'access_node_id' => ['nullable', 'string', 'exists:path_nodes,id'],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
        ]);

        $this->governance->assertStatusAndConfidenceAllowed(
            $request->user(),
            $data['status'] ?? null,
            $data['confidence'] ?? null,
            $room->status,
            $room->confidence
        );

        $before = $room->toArray();
        $room->fill($data);
        $room->save();

        $this->audit->record($request->user(), 'room.updated', 'room', $room->id, $before, $room->fresh()->toArray(), $request);
        $this->cache->invalidateCampus($room->floor?->building?->campus_id);

        return response()->json(['data' => $room->fresh()]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        if (! $request->user()->canPublish()) {
            return response()->json(['message' => 'Only reviewers or super-admins may delete rooms.'], 403);
        }

        $room = Room::with('floor.building')->find($id);
        if (! $room) {
            return response()->json(['message' => 'Room not found.'], 404);
        }

        $before = $room->toArray();
        $campusId = $room->floor?->building?->campus_id;
        $room->delete();

        $this->audit->record($request->user(), 'room.deleted', 'room', $id, $before, null, $request);
        $this->cache->invalidateCampus($campusId);

        return response()->json(['message' => 'Room deleted.']);
    }
}
