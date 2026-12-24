<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('path_nodes', function (Blueprint $table): void {
            $table->string('id', 64)->primary();
            $table->string('campus_id', 64);
            $table->string('building_id', 64)->nullable();
            $table->string('floor_id', 64)->nullable();
            $table->string('label', 160);
            $table->decimal('x', 10, 3);
            $table->decimal('y', 10, 3)->default(0);
            $table->decimal('z', 10, 3);
            $table->string('node_type', 32);
            $table->string('confidence', 32)->default('provisional');
            $table->string('status', 32)->default('draft');
            $table->timestamps();

            $table->foreign('campus_id')->references('id')->on('campuses')->cascadeOnDelete();
            $table->foreign('building_id')->references('id')->on('buildings')->nullOnDelete();
            $table->foreign('floor_id')->references('id')->on('floors')->nullOnDelete();

            $table->index(['campus_id', 'building_id', 'floor_id']);
            $table->index(['campus_id', 'status']);
        });

        Schema::create('path_edges', function (Blueprint $table): void {
            $table->string('id', 64)->primary();
            $table->string('campus_id', 64);
            $table->string('from_node_id', 64);
            $table->string('to_node_id', 64);
            $table->decimal('distance_m', 10, 3);
            $table->string('edge_type', 32);
            $table->string('directionality', 24)->default('bidirectional');
            $table->string('accessible', 16)->default('unknown');
            $table->json('access_rules_json')->nullable();
            $table->string('label', 160)->nullable();
            $table->string('confidence', 32)->default('provisional');
            $table->string('status', 32)->default('draft');
            $table->timestamps();

            $table->foreign('campus_id')->references('id')->on('campuses')->cascadeOnDelete();
            $table->foreign('from_node_id')->references('id')->on('path_nodes')->restrictOnDelete();
            $table->foreign('to_node_id')->references('id')->on('path_nodes')->restrictOnDelete();

            $table->index(['from_node_id', 'to_node_id']);
            $table->index(['campus_id', 'status', 'confidence']);
        });

        Schema::create('route_profiles', function (Blueprint $table): void {
            $table->string('id', 64)->primary();
            $table->string('name', 120);
            $table->string('description', 255)->nullable();
            $table->json('config_json');
            $table->boolean('enabled_public')->default(true);
            $table->timestamps();
        });

        Schema::create('graph_versions', function (Blueprint $table): void {
            $table->id();
            $table->string('campus_id', 64);
            $table->unsignedInteger('version');
            $table->string('change_summary', 255);
            $table->foreignId('published_by')->nullable()->constrained('users')->nullOnDelete();
            $table->text('verified_walk_notes')->nullable();
            $table->timestamp('published_at')->nullable();
            $table->timestamps();

            $table->foreign('campus_id')->references('id')->on('campuses')->cascadeOnDelete();
            $table->unique(['campus_id', 'version']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('graph_versions');
        Schema::dropIfExists('route_profiles');
        Schema::dropIfExists('path_edges');
        Schema::dropIfExists('path_nodes');
    }
};
