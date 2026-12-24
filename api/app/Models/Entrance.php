<?php

namespace App\Models;

use App\Models\Concerns\HasStringKey;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Entrance extends Model
{
    use HasStringKey;

    protected $fillable = [
        'id',
        'building_id',
        'name',
        'node_id',
        'local_x',
        'local_y',
        'local_z',
        'access_type',
        'confidence',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'local_x' => 'float',
            'local_y' => 'float',
            'local_z' => 'float',
        ];
    }

    public function building(): BelongsTo
    {
        return $this->belongsTo(Building::class, 'building_id');
    }

    public function pathNode(): BelongsTo
    {
        return $this->belongsTo(PathNode::class, 'node_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }
}
