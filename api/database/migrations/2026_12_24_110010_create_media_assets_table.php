<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('media_assets', function (Blueprint $table): void {
            $table->string('id', 64)->primary();
            $table->string('entity_id', 64)->nullable();
            $table->string('render_mode', 32)->default('procedural_blockout');
            $table->string('file_path', 255)->nullable();
            $table->string('original_filename', 255)->nullable();
            $table->string('source_file', 255)->nullable();
            $table->string('mime_type', 120)->default('application/octet-stream');
            $table->unsignedBigInteger('size_bytes')->default(0);
            $table->string('checksum', 64)->default('');
            $table->string('version', 64)->default('0.1.0');
            $table->string('source', 255)->default('owner_reference');
            $table->string('license', 120)->default('institutional_internal');
            $table->string('confidence', 32)->default('provisional');
            $table->string('status', 32)->default('draft');
            $table->json('metadata_json')->nullable();
            $table->foreignId('uploaded_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();

            $table->index(['entity_id', 'status']);
            $table->index(['status', 'confidence']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('media_assets');
    }
};
