<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('buildings', function (Blueprint $table): void {
            $table->string('id', 64)->primary();
            $table->string('campus_id', 64);
            $table->string('name', 180);
            $table->string('code', 32)->nullable();
            $table->json('aliases_json')->nullable();
            $table->string('category', 64)->default('academic_provisional');
            $table->string('category_label', 140)->nullable();
            $table->text('description')->nullable();
            $table->string('model_asset_id', 64)->nullable();
            $table->json('blockout_spec_json')->nullable();
            $table->json('footprint_geojson')->nullable();
            $table->json('source_references_json')->nullable();
            $table->json('known_unknowns_json')->nullable();
            $table->string('confidence', 32)->default('provisional');
            $table->string('status', 32)->default('draft');
            $table->timestamps();
            $table->softDeletes();

            $table->foreign('campus_id')->references('id')->on('campuses')->cascadeOnDelete();
            $table->foreign('model_asset_id')->references('id')->on('media_assets')->nullOnDelete();

            $table->index(['campus_id', 'status']);
            $table->index(['campus_id', 'code']);
            $table->index('name');
        });

        Schema::create('floors', function (Blueprint $table): void {
            $table->string('id', 64)->primary();
            $table->string('building_id', 64);
            $table->integer('level_index');
            $table->string('name', 120);
            $table->decimal('elevation_m', 8, 2)->default(0);
            $table->string('floorplan_asset_id', 64)->nullable();
            $table->string('confidence', 32)->default('provisional');
            $table->string('status', 32)->default('draft');
            $table->timestamps();

            $table->foreign('building_id')->references('id')->on('buildings')->cascadeOnDelete();
            $table->foreign('floorplan_asset_id')->references('id')->on('media_assets')->nullOnDelete();

            $table->unique(['building_id', 'level_index']);
            $table->index(['building_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('floors');
        Schema::dropIfExists('buildings');
    }
};
