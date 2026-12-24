<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('roles', function (Blueprint $table): void {
            $table->string('id', 64)->primary();
            $table->string('name', 80)->unique();
            $table->string('description', 255)->nullable();
            $table->json('permissions_json');
            $table->timestamps();
        });

        Schema::table('users', function (Blueprint $table): void {
            $table->string('role_id', 64)->nullable()->after('id');
            $table->foreign('role_id')->references('id')->on('roles')->nullOnDelete();
            $table->index('role_id');
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table): void {
            $table->dropForeign(['role_id']);
            $table->dropIndex(['role_id']);
            $table->dropColumn('role_id');
        });

        Schema::dropIfExists('roles');
    }
};
