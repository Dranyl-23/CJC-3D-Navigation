<?php

namespace App\Services;

use App\Models\GraphVersion;
use App\Models\User;
use Illuminate\Http\Exceptions\HttpResponseException;

/**
 * Enforces editorial publication vs. factual confidence boundaries and
 * mandatory confirmation before publishing route-affecting graph changes.
 */
class GovernanceGuard
{
    public function assertStatusAndConfidenceAllowed(
        User $user,
        ?string $targetStatus,
        ?string $targetConfidence,
        ?string $currentStatus = null,
        ?string $currentConfidence = null,
    ): void {
        if ($targetStatus !== null && $targetStatus !== $currentStatus) {
            if (in_array($targetStatus, ['published', 'archived'], true) && ! $user->canPublish()) {
                throw new HttpResponseException(response()->json([
                    'message' => 'Your role cannot publish or archive records. Submit as draft or in_review for reviewer approval.',
                    'code' => 'PUBLISH_FORBIDDEN',
                ], 403));
            }
        }

        if ($targetConfidence !== null && $targetConfidence !== $currentConfidence) {
            if ($targetConfidence === 'survey_verified' && ! $user->canVerifySurvey()) {
                throw new HttpResponseException(response()->json([
                    'message' => 'Your role cannot promote factual confidence to survey_verified.',
                    'code' => 'VERIFY_FORBIDDEN',
                ], 403));
            }
        }
    }

    public function assertRouteImpactConfirmed(User $user, bool $affectsPublishedGraph, bool $confirmed): void
    {
        if (! $affectsPublishedGraph) {
            return;
        }

        if (! $user->hasPermission('graph.publish')) {
            throw new HttpResponseException(response()->json([
                'message' => 'Your role cannot publish or alter published navigation graph records.',
                'code' => 'GRAPH_PUBLISH_FORBIDDEN',
            ], 403));
        }

        if (! $confirmed) {
            throw new HttpResponseException(response()->json([
                'message' => 'Explicit confirmation (confirm_route_impact=true) is required before publishing or modifying active route-affecting records.',
                'code' => 'ROUTE_IMPACT_CONFIRMATION_REQUIRED',
            ], 422));
        }
    }

    public function bumpGraphVersion(string $campusId, User $actor, string $summary, ?string $walkNotes = null): GraphVersion
    {
        $nextVersion = ((int) (GraphVersion::where('campus_id', $campusId)->max('version') ?? 0)) + 1;

        return GraphVersion::create([
            'campus_id' => $campusId,
            'version' => $nextVersion,
            'change_summary' => $summary,
            'published_by' => $actor->id,
            'verified_walk_notes' => $walkNotes,
            'published_at' => now(),
        ]);
    }
}
