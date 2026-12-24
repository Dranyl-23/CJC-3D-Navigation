<?php

namespace App\Models;

use App\Models\Concerns\HasStringKey;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;

class Building extends Model
{
    use HasStringKey, SoftDeletes;

    protected $fillable = [
        'id',
        'campus_id',
        'name',
        'code',
        'aliases_json',
        'category',
        'category_label',
        'description',
        'model_asset_id',
        'blockout_spec_json',
        'footprint_geojson',
        'source_references_json',
        'known_unknowns_json',
        'confidence',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'aliases_json' => 'array',
            'blockout_spec_json' => 'array',
            'footprint_geojson' => 'array',
            'source_references_json' => 'array',
            'known_unknowns_json' => 'array',
        ];
    }

    public function campus(): BelongsTo
    {
        return $this->belongsTo(Campus::class, 'campus_id');
    }

    public function modelAsset(): BelongsTo
    {
        return $this->belongsTo(MediaAsset::class, 'model_asset_id');
    }

    public function floors(): HasMany
    {
        return $this->hasMany(Floor::class, 'building_id')->orderBy('level_index');
    }

    public function entrances(): HasMany
    {
        return $this->hasMany(Entrance::class, 'building_id');
    }

    public function facilities(): HasMany
    {
        return $this->hasMany(Facility::class, 'building_id');
    }

    public function pathNodes(): HasMany
    {
        return $this->hasMany(PathNode::class, 'building_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }
}
