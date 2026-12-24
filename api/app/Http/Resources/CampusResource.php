<?php

namespace App\Http\Resources;

use App\Models\Campus;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Campus */
class CampusResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'slug' => $this->slug,
            'locationLabel' => $this->location_label,
            'coordinateConfig' => [
                'coordinateSystemId' => $this->coordinate_system_version,
                'originWgs84' => [
                    'latitude' => (float) $this->origin_lat,
                    'longitude' => (float) $this->origin_lng,
                ],
                'originConfidence' => $this->origin_confidence,
                'originNote' => $this->origin_note ?? '',
            ],
            'confidence' => $this->confidence,
            'status' => $this->status,
            'sourceReferences' => $this->source_references_json ?? [],
            'knownUnknowns' => $this->known_unknowns_json ?? [],
        ];
    }
}
