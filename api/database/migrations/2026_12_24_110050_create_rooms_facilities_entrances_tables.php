<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('rooms', function (Blueprint $table): void {
            $table->string('id', 64)->primary();
            $table->string('floor_id', 64);
            $table->string('room_code', 64);
            $table->string('name', 160);
            $table->string('category', 64)->default('classroom');
            $table->text('description')->nullable();
            $table->string('access_level', 32)->default('public');
            $table->string('access_node_id', 64)->nullable();
            $table->string('confidence', 32)->default('provisional');
            $table->string('status', 32)->default('draft');
            $table->timestamps();

            $table->foreign('floor_id')->references('id')->on('floors')->cascadeOnDelete();
            $table->foreign('access_node_id')->references('id')->on('path_nodes')->nullOnDelete();

            $table->index(['floor_id', 'room_code']);
            $table->index('name');
        });

        Schema::create('facilities', function (Blueprint $table): void {
            $table->string('id', 64)->primary();
            $table->string('campus_id', 64);
            $table->string('building_id', 64)->nullable();
            $table->string('floor_id', 64)->nullable();
            $table->string('room_id', 64)->nullable();
            $table->string('name', 160);
            $table->string('category', 64);
            $table->text('description')->nullable();
            $table->json('opening_hours_json')->nullable();
            $table->json('contact_details_json')->nullable();
            $table->string('confidence', 32)->default('provisional');
            $table->string('status', 32)->default('draft');
            $table->timestamps();

            $table->foreign('campus_id')->references('id')->on('campuses')->cascadeOnDelete();
            $table->foreign('building_id')->references('id')->on('buildings')->nullOnDelete();
            $table->foreign('floor_id')->references('id')->on('floors')->nullOnDelete();
            $table->foreign('room_id')->references('id')->on('rooms')->nullOnDelete();

            $table->index(['campus_id', 'category', 'status']);
            $table->index('name');
        });

        Schema::create('entrances', function (Blueprint $table): void {
            $table->string('id', 64)->primary();
            $table->string('building_id', 64);
            $table->string('name', 160);
            $table->string('node_id', 64)->nullable();
            $table->decimal('local_x', 10, 3)->default(0);
            $table->decimal('local_y', 10, 3)->default(0);
            $table->decimal('local_z', 10, 3)->default(0);
            $table->string('access_type', 32)->default('main');
            $table->string('confidence', 32)->default('provisional');
            $table->string('status', 32)->default('draft');
            $table->timestamps();

            $table->foreign('building_id')->references('id')->on('buildings')->cascadeOnDelete();
            $table->foreign('node_id')->references('id')->on('path_nodes')->restrictOnDelete();

            $table->index(['building_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('entrances');
        Schema::dropIfExists('facilities');
        Schema::dropIfExists('rooms');
    }
};
