<?php

use App\Http\Controllers\Api\V1\Admin\AdminAssetController;
use App\Http\Controllers\Api\V1\Admin\AdminAuditLogController;
use App\Http\Controllers\Api\V1\Admin\AdminBuildingController;
use App\Http\Controllers\Api\V1\Admin\AdminEntranceController;
use App\Http\Controllers\Api\V1\Admin\AdminFacilityController;
use App\Http\Controllers\Api\V1\Admin\AdminFloorController;
use App\Http\Controllers\Api\V1\Admin\AdminGraphController;
use App\Http\Controllers\Api\V1\Admin\AdminRoomController;
use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\PublicCampusController;
use App\Http\Controllers\Api\V1\RouteController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function (): void {
    // Health
    Route::get('/health', static fn () => response()->json([
        'status' => 'ok',
        'service' => 'cjc-smart-campus-api',
        'version' => '1.0.0',
    ]));

    // Public Read API (published entities only)
    Route::get('/campuses/{slug}/map', [PublicCampusController::class, 'campusMap']);
    Route::get('/buildings', [PublicCampusController::class, 'buildings']);
    Route::get('/buildings/{id}', [PublicCampusController::class, 'showBuilding']);
    Route::get('/buildings/{id}/floors', [PublicCampusController::class, 'buildingFloors']);
    Route::get('/search', [PublicCampusController::class, 'search'])->middleware('throttle:search');
    Route::get('/assets/manifest', [PublicCampusController::class, 'manifest']);
    Route::get('/assets/{id}/file', [PublicCampusController::class, 'serveAssetFile']);

    // Routing API (validated graph routing, rate-limited, no straight-line fallback)
    Route::post('/routes', [RouteController::class, 'store'])->middleware('throttle:routes');

    // Authentication (Sanctum tokens)
    Route::prefix('auth')->group(function (): void {
        Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:auth');
        Route::middleware('auth:sanctum')->group(function (): void {
            Route::get('/me', [AuthController::class, 'me']);
            Route::post('/logout', [AuthController::class, 'logout']);
        });
    });

    // Authenticated & RBAC-Protected Admin API
    Route::prefix('admin')
        ->middleware(['auth:sanctum', 'throttle:admin', 'can:admin.read'])
        ->group(function (): void {
            // Read listings
            Route::get('/buildings', [AdminBuildingController::class, 'index']);
            Route::get('/buildings/{id}', [AdminBuildingController::class, 'show']);
            Route::get('/floors', [AdminFloorController::class, 'index']);
            Route::get('/rooms', [AdminRoomController::class, 'index']);
            Route::get('/facilities', [AdminFacilityController::class, 'index']);
            Route::get('/entrances', [AdminEntranceController::class, 'index']);
            Route::get('/path-nodes', [AdminGraphController::class, 'nodes']);
            Route::get('/path-edges', [AdminGraphController::class, 'edges']);
            Route::get('/graph-versions', [AdminGraphController::class, 'versions']);
            Route::get('/assets', [AdminAssetController::class, 'index']);

            Route::get('/audit-logs', [AdminAuditLogController::class, 'index'])
                ->middleware('can:audit.read');

            // Write mutations
            Route::middleware('can:content.write')->group(function (): void {
                Route::post('/buildings', [AdminBuildingController::class, 'store']);
                Route::patch('/buildings/{id}', [AdminBuildingController::class, 'update']);
                Route::delete('/buildings/{id}', [AdminBuildingController::class, 'destroy']);

                Route::post('/floors', [AdminFloorController::class, 'store']);
                Route::patch('/floors/{id}', [AdminFloorController::class, 'update']);
                Route::delete('/floors/{id}', [AdminFloorController::class, 'destroy']);

                Route::post('/rooms', [AdminRoomController::class, 'store']);
                Route::patch('/rooms/{id}', [AdminRoomController::class, 'update']);
                Route::delete('/rooms/{id}', [AdminRoomController::class, 'destroy']);

                Route::post('/facilities', [AdminFacilityController::class, 'store']);
                Route::patch('/facilities/{id}', [AdminFacilityController::class, 'update']);
                Route::delete('/facilities/{id}', [AdminFacilityController::class, 'destroy']);

                Route::post('/entrances', [AdminEntranceController::class, 'store']);
                Route::patch('/entrances/{id}', [AdminEntranceController::class, 'update']);
                Route::delete('/entrances/{id}', [AdminEntranceController::class, 'destroy']);

                Route::post('/path-nodes', [AdminGraphController::class, 'storeNode']);
                Route::patch('/path-nodes/{id}', [AdminGraphController::class, 'updateNode']);
                Route::delete('/path-nodes/{id}', [AdminGraphController::class, 'destroyNode']);

                Route::post('/path-edges', [AdminGraphController::class, 'storeEdge']);
                Route::patch('/path-edges/{id}', [AdminGraphController::class, 'updateEdge']);
                Route::delete('/path-edges/{id}', [AdminGraphController::class, 'destroyEdge']);
            });

            // Hardened media asset upload & review
            Route::middleware('can:assets.upload')->group(function (): void {
                Route::post('/assets', [AdminAssetController::class, 'store']);
                Route::patch('/assets/{id}', [AdminAssetController::class, 'update']);
                Route::delete('/assets/{id}', [AdminAssetController::class, 'destroy']);
            });
        });
});
