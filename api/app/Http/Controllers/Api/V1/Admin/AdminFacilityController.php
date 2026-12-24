<?php

namespace App\Http\Controllers\Api\V1\Admin;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use App\Services\AuditLogger;
use App\Services\GovernanceGuard;
use App\Services\PublicCacheInvalidator;
use App\Support\DomainVocab;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AdminFacilityController extends Controller
{
    public function __construct(
        private readonly AuditLogger $audit,
        private readonly GovernanceGuard $governance,
        private readonly PublicCacheInvalidator $cache,
    ) {}

    public function index(Request $request): JsonResponse
    {
        $query = Facility::query();
        if ($request->filled('campus_id')) {
            $query->where('campus_id', $request->string('campus_id'));
        }
        if ($request->filled('category')) {
            $query->where('category', $request->string('category'));
        }

        return response()->json($query->orderBy('name')->paginate(50));
    }

    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'id' => ['sometimes', 'string', 'max:64', 'regex:/^[a-z0-9\-_]+$/i'],
            'campus_id' => ['required', 'string', 'exists:campuses,id'],
            'building_id' => ['nullable', 'string', 'exists:buildings,id'],
            'floor_id' => ['nullable', 'string', 'exists:floors,id'],
            'room_id' => ['nullable', 'string', 'exists:rooms,id'],
            'name' => ['required', 'string', 'max:160'],
            'category' => ['required', 'string', 'max:64'],
            'description' => ['nullable', 'string', 'max:2000'],
            'opening_hours_json' => ['nullable', 'array'],
            'contact_details_json' => ['nullable', 'array'],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
        ]);

        $data['status'] = $data['status'] ?? 'draft';
        $data['confidence'] = $data['confidence'] ?? 'provisional';
        $this->governance->assertStatusAndConfidenceAllowed($request->user(), $data['status'], $data['confidence']);

        $facility = Facility::create($data);
        $this->audit->record($request->user(), 'facility.created', 'facility', $facility->id, null, $facility->toArray(), $request);
        $this->cache->invalidateCampus($facility->campus_id);

        return response()->json(['data' => $facility], 201);
    }

    public function update(Request $request, string $id): JsonResponse
    {
        $facility = Facility::find($id);
        if (! $facility) {
            return response()->json(['message' => 'Facility not found.'], 404);
        }

        $data = $request->validate([
            'building_id' => ['nullable', 'string', 'exists:buildings,id'],
            'floor_id' => ['nullable', 'string', 'exists:floors,id'],
            'room_id' => ['nullable', 'string', 'exists:rooms,id'],
            'name' => ['sometimes', 'string', 'max:160'],
            'category' => ['sometimes', 'string', 'max:64'],
            'description' => ['nullable', 'string', 'max:2000'],
            'opening_hours_json' => ['nullable', 'array'],
            'contact_details_json' => ['nullable', 'array'],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
        ]);

        $this->governance->assertStatusAndConfidenceAllowed(
            $request->user(),
            $data['status'] ?? null,
            $data['confidence'] ?? null,
            $facility->status,
            $facility->confidence
        );

        $before = $facility->toArray();
        $facility->fill($data);
        $facility->save();

        $this->audit->record($request->user(), 'facility.updated', 'facility', $facility->id, $before, $facility->fresh()->toArray(), $request);
        $this->cache->invalidateCampus($facility->campus_id);

        return response()->json(['data' => $facility->fresh()]);
    }

    public function destroy(Request $request, string $id): JsonResponse
    {
        if (! $request->user()->canPublish()) {
            return response()->json(['message' => 'Only reviewers or super-admins may delete facilities.'], 403);
        }

        $facility = Facility::find($id);
        if (! $facility) {
            return response()->json(['message' => 'Facility not found.'], 404);
        }

        $before = $facility->toArray();
        $campusId = $facility->campus_id;
        $facility->delete();

        $this->audit->record($request->user(), 'facility.deleted', 'facility', $id, $before, null, $request);
        $this->cache->invalidateCampus($campusId);

        return response()->json(['message' => 'Facility deleted.']);
    }
}
