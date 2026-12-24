<?php

namespace Tests\Feature;

use App\Models\PathEdge;
use App\Models\PathNode;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class RoutingApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_default_route_refuses_provisional_only_edges_without_straight_line_fallback(): void
    {
        $response = $this->postJson('/api/v1/routes', [
            'campus_slug' => 'cor-jesu-college',
            'origin_entity_id' => 'bldg-norbert',
            'destination_entity_id' => 'bldg-dtvet',
            'profile' => 'standard_walking',
        ]);

        $response->assertStatus(422)
            ->assertJsonPath('ok', false)
            ->assertJsonPath('code', 'UNPUBLISHED_EDGES_ONLY');
    }

    public function test_provisional_preview_calculates_valid_astar_route_with_warnings(): void
    {
        $response = $this->postJson('/api/v1/routes', [
            'campus_slug' => 'cor-jesu-college',
            'origin_entity_id' => 'ent-norbert-front',
            'destination_entity_id' => 'bldg-dtvet',
            'profile' => 'standard_walking',
            'allow_provisional_preview' => true,
        ]);

        $response->assertOk()
            ->assertHeader('X-Graph-Version', '1')
            ->assertJsonPath('ok', true)
            ->assertJsonPath('confidenceSummary.containsProvisional', true)
            ->assertJsonPath('orderedNodeIds.0', 'n-norbert-front');

        $this->assertGreaterThan(50, $response->json('totalDistanceM'));
        $this->assertNotEmpty($response->json('instructions'));
        $this->assertNotEmpty($response->json('warnings'));
    }

    public function test_step_free_profile_rejects_unverified_accessibility_and_avoids_stairs(): void
    {
        // Unverified provisional edges have accessible=unknown -> rejected on step_free
        $this->postJson('/api/v1/routes', [
            'campus_slug' => 'cor-jesu-college',
            'origin_entity_id' => 'bldg-norbert',
            'destination_entity_id' => 'bldg-computer-lab',
            'profile' => 'step_free',
            'allow_provisional_preview' => true,
        ])->assertStatus(422)
            ->assertJsonPath('code', 'DESTINATION_INACCESSIBLE');

        // Build verified mini sub-graph: A -> B via short stairs (not accessible) vs A -> C -> B via ramp (accessible)
        PathNode::create(['id' => 'n-v-a', 'campus_id' => 'campus-cjc-main', 'label' => 'Verified Origin', 'x' => 0, 'y' => 0, 'z' => 0, 'node_type' => 'outdoor_junction', 'confidence' => 'owner_confirmed', 'status' => 'published']);
        PathNode::create(['id' => 'n-v-b', 'campus_id' => 'campus-cjc-main', 'label' => 'Verified Goal', 'x' => 10, 'y' => 0, 'z' => 0, 'node_type' => 'outdoor_junction', 'confidence' => 'owner_confirmed', 'status' => 'published']);
        PathNode::create(['id' => 'n-v-c', 'campus_id' => 'campus-cjc-main', 'label' => 'Ramp Landing', 'x' => 5, 'y' => 0, 'z' => 8, 'node_type' => 'ramp_top', 'confidence' => 'owner_confirmed', 'status' => 'published']);

        PathEdge::create(['id' => 'e-v-stairs', 'campus_id' => 'campus-cjc-main', 'from_node_id' => 'n-v-a', 'to_node_id' => 'n-v-b', 'distance_m' => 10, 'edge_type' => 'stairs', 'directionality' => 'bidirectional', 'accessible' => 'no', 'access_rules_json' => ['access' => 'public'], 'label' => 'Short Stairs', 'confidence' => 'owner_confirmed', 'status' => 'published']);
        PathEdge::create(['id' => 'e-v-ramp1', 'campus_id' => 'campus-cjc-main', 'from_node_id' => 'n-v-a', 'to_node_id' => 'n-v-c', 'distance_m' => 10, 'edge_type' => 'ramp', 'directionality' => 'bidirectional', 'accessible' => 'yes', 'access_rules_json' => ['access' => 'public'], 'label' => 'Access Ramp 1', 'confidence' => 'owner_confirmed', 'status' => 'published']);
        PathEdge::create(['id' => 'e-v-ramp2', 'campus_id' => 'campus-cjc-main', 'from_node_id' => 'n-v-c', 'to_node_id' => 'n-v-b', 'distance_m' => 10, 'edge_type' => 'ramp', 'directionality' => 'bidirectional', 'accessible' => 'yes', 'access_rules_json' => ['access' => 'public'], 'label' => 'Access Ramp 2', 'confidence' => 'owner_confirmed', 'status' => 'published']);

        // Standard walking takes 10m stairs
        $this->postJson('/api/v1/routes', [
            'campus_slug' => 'cor-jesu-college',
            'origin_entity_id' => 'n-v-a',
            'destination_entity_id' => 'n-v-b',
            'profile' => 'standard_walking',
        ])->assertOk()
            ->assertJsonPath('orderedEdgeIds', ['e-v-stairs'])
            ->assertJsonPath('confidenceSummary.containsProvisional', false);

        // Step-free strictly avoids stairs and routes via 20m verified ramp
        $this->postJson('/api/v1/routes', [
            'campus_slug' => 'cor-jesu-college',
            'origin_entity_id' => 'n-v-a',
            'destination_entity_id' => 'n-v-b',
            'profile' => 'step_free',
        ])->assertOk()
            ->assertJsonPath('orderedEdgeIds', ['e-v-ramp1', 'e-v-ramp2'])
            ->assertJsonPath('totalDistanceM', 20);
    }

    public function test_stale_graph_version_and_unauthorized_staff_profile_return_explicit_errors(): void
    {
        $this->postJson('/api/v1/routes', [
            'campus_slug' => 'cor-jesu-college',
            'origin_entity_id' => 'bldg-norbert',
            'destination_entity_id' => 'bldg-dtvet',
            'expected_graph_version' => 99,
        ])->assertStatus(409)
            ->assertJsonPath('code', 'STALE_GRAPH_VERSION');

        $this->postJson('/api/v1/routes', [
            'campus_slug' => 'cor-jesu-college',
            'origin_entity_id' => 'bldg-norbert',
            'destination_entity_id' => 'bldg-dtvet',
            'profile' => 'staff_restricted',
        ])->assertStatus(403)
            ->assertJsonPath('code', 'DESTINATION_INACCESSIBLE');
    }
}
