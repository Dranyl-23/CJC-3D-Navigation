<?php

namespace App\Models;

use App\Models\Concerns\HasStringKey;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Floor extends Model
{
    use HasStringKey;

    protected $fillable = [
        'id',
        'building_id',
        'level_index',
        'name',
        'elevation_m',
        'floorplan_asset_id',
        'confidence',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'level_index' => 'integer',
            'elevation_m' => 'float',
        ];
    }

    public function building(): BelongsTo
    {
        return $this->belongsTo(Building::class, 'building_id');
    }

    public function floorplanAsset(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'floorplan_asset_id');
    }

    public function rooms(): HasMany
    {
        return $this->hasMany(Room::class, 'floor_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }
}
