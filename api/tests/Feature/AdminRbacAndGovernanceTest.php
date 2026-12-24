<?php

namespace Tests\Feature;

use App\Models\AuditLog;
use App\Models\GraphVersion;
use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Laravel\Sanctum\Sanctum;
use RuntimeException;
use Tests\TestCase;

class AdminRbacAndGovernanceTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    private function createUserWithRole(string $roleId, string $email): User
    {
        $user = new User([
            'name' => "Test {$roleId}",
            'email' => $email,
            'password' => Hash::make('StrongPassword-2026!'),
        ]);
        $user->role_id = $roleId;
        $user->save();

        return $user;
    }

    public function test_unauthenticated_requests_to_admin_endpoints_return_401(): void
    {
        $this->getJson('/api/v1/admin/buildings')->assertUnauthorized();
        $this->postJson('/api/v1/admin/buildings', [])->assertUnauthorized();
    }

    public function test_viewer_can_read_admin_data_and_audit_logs_but_cannot_mutate(): void
    {
        $viewer = $this->createUserWithRole(Role::VIEWER, 'viewer@cjc.edu.ph');
        Sanctum::actingAs($viewer);

        $this->getJson('/api/v1/admin/buildings')->assertOk();
        $this->getJson('/api/v1/admin/audit-logs')->assertOk();

        $this->postJson('/api/v1/admin/buildings', [
            'campus_id' => 'campus-cjc-main',
            'name' => 'Unauthorized Building',
        ])->assertForbidden();
    }

    public function test_editor_can_create_draft_but_cannot_publish_or_survey_verify(): void
    {
        $editor = $this->createUserWithRole(Role::EDITOR, 'editor@cjc.edu.ph');
        Sanctum::actingAs($editor);

        // Editor attempting direct publish is blocked (403)
        $this->postJson('/api/v1/admin/buildings', [
            'campus_id' => 'campus-cjc-main',
            'name' => 'Editor Attempt Published',
            'status' => 'published',
        ])->assertForbidden()
            ->assertJsonPath('code', 'PUBLISH_FORBIDDEN');

        // Editor attempting survey_verified is blocked (403)
        $this->postJson('/api/v1/admin/buildings', [
            'campus_id' => 'campus-cjc-main',
            'name' => 'Editor Attempt Survey',
            'confidence' => 'survey_verified',
            'status' => 'draft',
        ])->assertForbidden()
            ->assertJsonPath('code', 'VERIFY_FORBIDDEN');

        // Editor creating a draft succeeds and logs an immutable AuditLog entry
        $createRes = $this->postJson('/api/v1/admin/buildings', [
            'campus_id' => 'campus-cjc-main',
            'name' => 'New Library Annex Candidate',
            'code' => 'LIB-DRAFT',
            'status' => 'draft',
            'confidence' => 'provisional',
        ])->assertCreated();

        $buildingId = $createRes->json('data.id');

        // Draft does NOT appear publicly
        $this->getJson("/api/v1/buildings/{$buildingId}")->assertNotFound();

        $log = AuditLog::where('entity_id', $buildingId)->where('action', 'building.created')->first();
        $this->assertNotNull($log);
        $this->assertSame($editor->id, $log->actor_id);

        // Verify AuditLog immutability
        $this->expectException(RuntimeException::class);
        $log->update(['action' => 'tampered']);
    }

    public function test_reviewer_can_publish_draft_invalidating_public_cache(): void
    {
        // Warm public cache first (9 published buildings)
        $this->getJson('/api/v1/campuses/cor-jesu-college/map')->assertJsonCount(9, 'buildings');

        $reviewer = $this->createUserWithRole(Role::REVIEWER, 'reviewer@cjc.edu.ph');
        Sanctum::actingAs($reviewer);

        $this->patchJson('/api/v1/admin/buildings/bldg-draft-unverified', [
            'name' => 'Published Verified Hall',
            'status' => 'published',
            'confidence' => 'owner_confirmed',
        ])->assertOk()
            ->assertJsonPath('data.status', 'published');

        // Public map immediately reflects 10 published buildings
        $this->getJson('/api/v1/campuses/cor-jesu-college/map')
            ->assertOk()
            ->assertJsonCount(10, 'buildings');

        // Audit log contains before & after snapshots
        $log = AuditLog::where('entity_id', 'bldg-draft-unverified')
            ->where('action', 'building.updated')
            ->latest('id')
            ->first();
        $this->assertNotNull($log);
        $this->assertSame('draft', $log->before_json['status']);
        $this->assertSame('published', $log->after_json['status']);
    }

    public function test_route_affecting_graph_changes_require_confirmation_and_enforce_graph_integrity(): void
    {
        $reviewer = $this->createUserWithRole(Role::REVIEWER, 'reviewer2@cjc.edu.ph');
        Sanctum::actingAs($reviewer);

        // 1. Publishing a node without confirm_route_impact=true returns 422
        $this->postJson('/api/v1/admin/path-nodes', [
            'id' => 'n-new-published',
            'campus_id' => 'campus-cjc-main',
            'label' => 'New Plaza Node',
            'x' => 5,
            'y' => 0,
            'z' => 15,
            'node_type' => 'outdoor_junction',
            'status' => 'published',
        ])->assertStatus(422)
            ->assertJsonPath('code', 'ROUTE_IMPACT_CONFIRMATION_REQUIRED');

        // 2. With confirm_route_impact=true it succeeds and increments graph_versions to 2
        $this->postJson('/api/v1/admin/path-nodes', [
            'id' => 'n-new-published',
            'campus_id' => 'campus-cjc-main',
            'label' => 'New Plaza Node',
            'x' => 5,
            'y' => 0,
            'z' => 15,
            'node_type' => 'outdoor_junction',
            'status' => 'published',
            'confirm_route_impact' => true,
            'change_summary' => 'Added verified plaza node',
        ])->assertCreated();

        $this->assertSame(2, (int) GraphVersion::where('campus_id', 'campus-cjc-main')->max('version'));

        // 3. Stairs cannot be marked accessible=yes
        $this->postJson('/api/v1/admin/path-edges', [
            'campus_id' => 'campus-cjc-main',
            'from_node_id' => 'n-norbert-front',
            'to_node_id' => 'n-new-published',
            'distance_m' => 20,
            'edge_type' => 'stairs',
            'accessible' => 'yes',
            'status' => 'draft',
        ])->assertStatus(422)
            ->assertJsonValidationErrors('accessible');

        // 4. Distance shorter than Euclidean 3D distance violates A* admissibility
        $this->postJson('/api/v1/admin/path-edges', [
            'campus_id' => 'campus-cjc-main',
            'from_node_id' => 'n-norbert-front',
            'to_node_id' => 'n-new-published',
            'distance_m' => 2.0,
            'edge_type' => 'walkway',
            'status' => 'draft',
        ])->assertStatus(422)
            ->assertJsonValidationErrors('distance_m');

        // 5. Indoor node without building_id + floor_id is rejected
        $this->postJson('/api/v1/admin/path-nodes', [
            'campus_id' => 'campus-cjc-main',
            'label' => 'Orphan Corridor',
            'x' => 0,
            'y' => 4,
            'z' => 0,
            'node_type' => 'corridor_junction',
            'status' => 'draft',
        ])->assertStatus(422)
            ->assertJsonValidationErrors('floor_id');

        // 6. Deleting a node referenced by active edges returns 409 NODE_IN_USE
        $this->deleteJson('/api/v1/admin/path-nodes/n-norbert-front', [
            'confirm_route_impact' => true,
        ])->assertStatus(409)
            ->assertJsonPath('code', 'NODE_IN_USE');
    }

    public function test_login_and_logout_token_lifecycle(): void
    {
        $loginRes = $this->postJson('/api/v1/auth/login', [
            'email' => (string) env('CJC_SEED_ADMIN_EMAIL', 'admin@cjc.edu.ph'),
            'password' => (string) env('CJC_SEED_ADMIN_PASSWORD', 'ChangeMe-Dev-Only-2026!'),
        ])->assertOk()
            ->assertJsonPath('user.role', Role::SUPER_ADMIN);

        $token = $loginRes->json('token');

        $this->withHeader('Authorization', "Bearer {$token}")
            ->getJson('/api/v1/auth/me')
            ->assertOk()
            ->assertJsonPath('user.role', Role::SUPER_ADMIN);

        $this->withHeader('Authorization', "Bearer {$token}")
            ->postJson('/api/v1/auth/logout')
            ->assertOk();
    }
}
