<?php

namespace App\Http\Resources;

use App\Models\Facility;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Facility */
class FacilityResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'campusId' => $this->campus_id,
            'buildingId' => $this->building_id,
            'floorId' => $this->floor_id,
            'roomId' => $this->room_id,
            'name' => $this->name,
            'category' => $this->category,
            'description' => $this->description ?? '',
            'openingHours' => is_array($this->opening_hours_json) ? ($this->opening_hours_json['summary'] ?? null) : null,
            'contactDetails' => is_array($this->contact_details_json) ? ($this->contact_details_json['summary'] ?? null) : null,
            'confidence' => $this->confidence,
            'status' => $this->status,
        ];
    }
}
