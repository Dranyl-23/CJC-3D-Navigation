<?php

namespace App\Http\Resources;

use App\Models\Entrance;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Entrance */
class EntranceResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'buildingId' => $this->building_id,
            'name' => $this->name,
            'nodeId' => $this->node_id,
            'localPosition' => [
                'x' => (float) $this->local_x,
                'y' => (float) $this->local_y,
                'z' => (float) $this->local_z,
            ],
            'accessType' => $this->access_type,
            'confidence' => $this->confidence,
            'status' => $this->status,
        ];
    }
}
