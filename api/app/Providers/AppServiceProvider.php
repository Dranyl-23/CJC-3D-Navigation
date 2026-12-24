<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        //
    }

    public function boot(): void
    {
        // Least-privilege RBAC Gates
        Gate::define('admin.read', static fn (User $user): bool => $user->hasPermission('admin.read'));
        Gate::define('content.write', static fn (User $user): bool => $user->hasPermission('content.write'));
        Gate::define('content.publish', static fn (User $user): bool => $user->hasPermission('content.publish'));
        Gate::define('content.verify', static fn (User $user): bool => $user->hasPermission('content.verify'));
        Gate::define('graph.publish', static fn (User $user): bool => $user->hasPermission('graph.publish'));
        Gate::define('assets.upload', static fn (User $user): bool => $user->hasPermission('assets.upload'));
        Gate::define('audit.read', static fn (User $user): bool => $user->hasPermission('audit.read'));

        // API Rate Limiters per backend-engineering.md
        RateLimiter::for('auth', static function (Request $request): Limit {
            $key = strtolower((string) $request->input('email', '')).'|'.$request->ip();

            return Limit::perMinute(10)->by($key);
        });

        RateLimiter::for('search', static function (Request $request): Limit {
            return Limit::perMinute(60)->by((string) $request->ip());
        });

        RateLimiter::for('routes', static function (Request $request): Limit {
            return Limit::perMinute(30)->by((string) $request->ip());
        });

        RateLimiter::for('admin', static function (Request $request): Limit {
            return Limit::perMinute(120)->by((string) ($request->user()?->id ?? $request->ip()));
        });
    }
}
