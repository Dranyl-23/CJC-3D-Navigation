<?php

namespace App\Models;

use App\Models\Concerns\HasStringKey;
use Illuminate\Database\Eloquent\Model;

class RouteProfile extends Model
{
    use HasStringKey;

    protected $fillable = [
        'id',
        'name',
        'description',
        'config_json',
        'enabled_public',
    ];

    protected function casts(): array
    {
        return [
            'config_json' => 'array',
            'enabled_public' => 'boolean',
        ];
    }
}
