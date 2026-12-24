<?php

namespace App\Models;

use App\Models\Concerns\HasStringKey;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PathEdge extends Model
{
    use HasStringKey;

    protected $fillable = [
        'id',
        'campus_id',
        'from_node_id',
        'to_node_id',
        'distance_m',
        'edge_type',
        'directionality',
        'accessible',
        'access_rules_json',
        'label',
        'confidence',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'distance_m' => 'float',
            'access_rules_json' => 'array',
        ];
    }

    public function campus(): BelongsTo
    {
        return $this->belongsTo(Campus::class, 'campus_id');
    }

    public function fromNode(): BelongsTo
    {
        return $this->belongsTo(PathNode::class, 'from_node_id');
    }

    public function toNode(): BelongsTo
    {
        return $this->belongsTo(PathNode::class, 'to_node_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }
}
