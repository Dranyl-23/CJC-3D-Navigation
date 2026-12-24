<?php

namespace Tests\Feature;

use App\Models\Role;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AssetUploadSecurityTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
        $this->seed(DatabaseSeeder::class);
    }

    private function actingAsReviewer(): User
    {
        $user = new User([
            'name' => 'Reviewer Upload',
            'email' => 'upload-reviewer@cjc.edu.ph',
            'password' => Hash::make('StrongPassword-2026!'),
        ]);
        $user->role_id = Role::REVIEWER;
        $user->save();

        Sanctum::actingAs($user);

        return $user;
    }

    public function test_rejects_arbitrary_remote_asset_urls_and_malicious_files(): void
    {
        $this->actingAsReviewer();

        // 1. Remote URL injection blocked
        $validGlb = UploadedFile::fake()->createWithContent('norbert.glb', "glTF\x02\x00\x00\x00\x20\x00\x00\x00fake-glb-body");
        $this->post('/api/v1/admin/assets', [
            'file' => $validGlb,
            'remote_url' => 'https://evil.example/malicious.glb',
        ], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonValidationErrors('remote_url');

        // 2. Disallowed executable extension rejected
        $phpShell = UploadedFile::fake()->createWithContent('shell.php', '<?php system($_GET["c"]); ?>');
        $this->post('/api/v1/admin/assets', [
            'file' => $phpShell,
        ], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonPath('code', 'UNSUPPORTED_ASSET_TYPE');

        // 3. Spoofed .glb with non-glTF magic bytes rejected
        $spoofedGlb = UploadedFile::fake()->createWithContent('fake.glb', '<script>alert(1)</script>');
        $this->post('/api/v1/admin/assets', [
            'file' => $spoofedGlb,
        ], ['Accept' => 'application/json'])
            ->assertStatus(422)
            ->assertJsonPath('code', 'INVALID_FILE_SIGNATURE');
    }

    public function test_valid_glb_upload_stores_checksum_outside_webroot_and_controls_access(): void
    {
        $this->actingAsReviewer();

        $glbBytes = "glTF\x02\x00\x00\x00\x1C\x00\x00\x00\x00\x00\x00\x00JSON{}";
        $file = UploadedFile::fake()->createWithContent('norbert_v1.glb', $glbBytes);

        $uploadRes = $this->post('/api/v1/admin/assets', [
            'file' => $file,
            'entity_id' => 'bldg-norbert',
            'version' => '1.0.0',
            'status' => 'draft',
            'confidence' => 'owner_confirmed',
        ], ['Accept' => 'application/json']);

        $uploadRes->assertCreated()
            ->assertJsonPath('data.mime_type', 'model/gltf-binary')
            ->assertJsonPath('data.checksum', hash('sha256', $glbBytes));

        $assetId = $uploadRes->json('data.id');
        $storedPath = $uploadRes->json('data.file_path');

        Storage::disk('local')->assertExists($storedPath);
        $this->assertStringNotContainsString('norbert_v1.glb', $storedPath);

        // Publish asset and verify public controlled download returns ETag + nosniff
        $this->patchJson("/api/v1/admin/assets/{$assetId}", [
            'status' => 'published',
        ])->assertOk();

        $this->get("/api/v1/assets/{$assetId}/file")
            ->assertOk()
            ->assertHeader('X-Content-Type-Options', 'nosniff')
            ->assertHeader('ETag', '"'.hash('sha256', $glbBytes).'"');
    }
}
