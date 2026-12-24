<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('campuses', function (Blueprint $table): void {
            $table->string('id', 64)->primary();
            $table->string('name', 160);
            $table->string('slug', 120)->unique();
            $table->string('location_label', 200)->default('');
            $table->decimal('origin_lat', 10, 7);
            $table->decimal('origin_lng', 10, 7);
            $table->string('coordinate_system_version', 64)->default('cjc-local-meters-v1');
            $table->string('origin_confidence', 32)->default('provisional');
            $table->text('origin_note')->nullable();
            $table->json('boundary_geojson')->nullable();
            $table->json('source_references_json')->nullable();
            $table->json('known_unknowns_json')->nullable();
            $table->json('metadata_json')->nullable();
            $table->string('confidence', 32)->default('provisional');
            $table->string('status', 32)->default('draft');
            $table->timestamps();

            $table->index(['slug', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('campuses');
    }
};
