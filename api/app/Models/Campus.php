<?php

namespace App\Models;

use App\Models\Concerns\HasStringKey;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Campus extends Model
{
    use HasStringKey;

    protected $fillable = [
        'id',
        'name',
        'slug',
        'location_label',
        'origin_lat',
        'origin_lng',
        'coordinate_system_version',
        'origin_confidence',
        'origin_note',
        'boundary_geojson',
        'source_references_json',
        'known_unknowns_json',
        'metadata_json',
        'confidence',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'origin_lat' => 'float',
            'origin_lng' => 'float',
            'boundary_geojson' => 'array',
            'source_references_json' => 'array',
            'known_unknowns_json' => 'array',
            'metadata_json' => 'array',
        ];
    }

    public function buildings(): HasMany
    {
        return $this->hasMany(Building::class, 'campus_id');
    }

    public function facilities(): HasMany
    {
        return $this->hasMany(Facility::class, 'campus_id');
    }

    public function pathNodes(): HasMany
    {
        return $this->hasMany(PathNode::class, 'campus_id');
    }

    public function pathEdges(): HasMany
    {
        return $this->hasMany(PathEdge::class, 'campus_id');
    }

    public function graphVersions(): HasMany
    {
        return $this->hasMany(GraphVersion::class, 'campus_id');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }
}
