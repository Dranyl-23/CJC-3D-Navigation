<?php

namespace App\Http\Resources;

use App\Models\Floor;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Floor */
class FloorResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'buildingId' => $this->building_id,
            'levelIndex' => (int) $this->level_index,
            'name' => $this->name,
            'elevationM' => (float) $this->elevation_m,
            'floorplanAssetId' => $this->floorplan_asset_id,
            'rooms' => $this->relationLoaded('rooms')
                ? RoomResource::collection($this->rooms)->resolve($request)
                : [],
            'confidence' => $this->confidence,
            'status' => $this->status,
        ];
    }
}
