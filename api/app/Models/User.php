<?php

namespace App\Models;

use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    /** @use HasFactory<UserFactory> */
    use HasApiTokens, HasFactory, Notifiable;

    /**
     * Explicit fillable allowlist (role_id is intentionally excluded from public self-assignment
     * and only assigned explicitly by server-side seeders / super-admin flows).
     */
    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function role(): BelongsTo
    {
        return $this->belongsTo(Role::class, 'role_id');
    }

    public function auditLogs(): HasMany
    {
        return $this->hasMany(AuditLog::class, 'actor_id');
    }

    public function hasRole(string ...$roleIds): bool
    {
        return $this->role_id !== null && in_array($this->role_id, $roleIds, true);
    }

    public function hasPermission(string $permission): bool
    {
        if ($this->role_id === Role::SUPER_ADMIN) {
            return true;
        }

        $permissions = $this->role?->permissions_json ?? [];

        return in_array('*', $permissions, true) || in_array($permission, $permissions, true);
    }

    public function canPublish(): bool
    {
        return $this->hasPermission('content.publish');
    }

    public function canVerifySurvey(): bool
    {
        return $this->hasPermission('content.verify');
    }
}
