<?php

namespace App\Models;

use App\Models\Concerns\HasStringKey;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Role extends Model
{
    use HasStringKey;

    public const SUPER_ADMIN = 'super_admin';

    public const REVIEWER = 'reviewer';

    public const EDITOR = 'editor';

    public const VIEWER = 'viewer';

    protected $fillable = [
        'id',
        'name',
        'description',
        'permissions_json',
    ];

    protected function casts(): array
    {
        return [
            'permissions_json' => 'array',
        ];
    }

    public function users(): HasMany
    {
        return $this->hasMany(User::class, 'role_id');
    }
}
