<?php

namespace Tests\Feature;

use App\Models\Floor;
use App\Models\Room;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class PublicCampusApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_campus_map_returns_published_buildings_and_never_leaks_drafts(): void
    {
        $response = $this->getJson('/api/v1/campuses/cor-jesu-college/map');

        $response->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('X-Frame-Options', 'DENY')
            ->assertHeader('X-Graph-Version', '1')
            ->assertJsonPath('campus.slug', 'cor-jesu-college')
            ->assertJsonCount(9, 'buildings')
            ->assertJsonCount(9, 'manifest.assets');

        $buildingIds = collect($response->json('buildings'))->pluck('id')->all();
        $this->assertContains('bldg-norbert', $buildingIds);
        $this->assertContains('bldg-computer-lab', $buildingIds);
        $this->assertNotContains('bldg-draft-unverified', $buildingIds);

        // Verify nested floors & entrances serialize as plain JSON lists (not { data: [...] } wrappers)
        $firstBuilding = $response->json('buildings.0');
        $this->assertIsArray($firstBuilding['floors']);
        $this->assertTrue(array_is_list($firstBuilding['floors']));
        $this->assertIsArray($firstBuilding['entrances']);
        $this->assertTrue(array_is_list($firstBuilding['entrances']));
    }

    public function test_draft_building_returns_404_on_public_show_endpoint(): void
    {
        $this->getJson('/api/v1/buildings/bldg-draft-unverified')->assertNotFound();
        $this->getJson('/api/v1/buildings/bldg-norbert')
            ->assertOk()
            ->assertJsonPath('data.code', 'NRB');
    }

    public function test_public_search_finds_published_buildings_and_excludes_drafts_and_restricted_rooms(): void
    {
        // Create one published public room and one published staff_only room
        $floor = Floor::create([
            'id' => 'fl-nrb-1',
            'building_id' => 'bldg-norbert',
            'level_index' => 1,
            'name' => 'Ground Level (Test Fixture)',
            'elevation_m' => 0,
            'confidence' => 'provisional',
            'status' => 'published',
        ]);

        Room::create([
            'id' => 'rm-public-101',
            'floor_id' => $floor->id,
            'room_code' => 'TEST-101',
            'name' => 'Public Test Room',
            'category' => 'classroom',
            'access_level' => 'public',
            'confidence' => 'provisional',
            'status' => 'published',
        ]);

        Room::create([
            'id' => 'rm-staff-vault',
            'floor_id' => $floor->id,
            'room_code' => 'STAFF-999',
            'name' => 'Restricted Server Vault',
            'category' => 'utility',
            'access_level' => 'restricted',
            'confidence' => 'provisional',
            'status' => 'published',
        ]);

        $this->getJson('/api/v1/search?q=Norbert')
            ->assertOk()
            ->assertJsonPath('results.0.id', 'bldg-norbert');

        $this->getJson('/api/v1/search?q=DRAFT-00')
            ->assertOk()
            ->assertJsonPath('count', 0);

        $this->getJson('/api/v1/search?q=TEST-101')
            ->assertOk()
            ->assertJsonPath('count', 1)
            ->assertJsonPath('results.0.entityType', 'room');

        $this->getJson('/api/v1/search?q=STAFF-999')
            ->assertOk()
            ->assertJsonPath('count', 0);
    }

    public function test_manifest_endpoint_only_includes_published_building_assets(): void
    {
        $response = $this->getJson('/api/v1/assets/manifest?campus=cor-jesu-college');

        $response->assertOk()
            ->assertJsonPath('campus_slug', 'cor-jesu-college')
            ->assertJsonCount(9, 'assets');
    }
}
