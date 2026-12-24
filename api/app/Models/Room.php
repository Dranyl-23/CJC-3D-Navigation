<?php

namespace App\Models;

use App\Models\Concerns\HasStringKey;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Room extends Model
{
    use HasStringKey;

    protected $fillable = [
        'id',
        'floor_id',
        'room_code',
        'name',
        'category',
        'description',
        'access_level',
        'access_node_id',
        'confidence',
        'status',
    ];

    public function floor(): BelongsTo
    {
        return $this->belongsTo(Floor::class, 'floor_id');
    }

    public function accessNode(): BelongsTo
    {
        return $this->belongsTo(PathNode::class, 'access_node_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }

    public function scopePublicAccess(Builder $query): Builder
    {
        return $query->where('access_level', 'public');
    }
}
