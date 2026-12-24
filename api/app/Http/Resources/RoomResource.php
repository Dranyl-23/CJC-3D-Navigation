<?php

namespace App\Http\Resources;

use App\Models\Room;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Room */
class RoomResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'floorId' => $this->floor_id,
            'roomCode' => $this->room_code,
            'name' => $this->name,
            'category' => $this->category,
            'description' => $this->description ?? '',
            'accessLevel' => $this->access_level,
            'accessNodeId' => $this->access_node_id,
            'confidence' => $this->confidence,
            'status' => $this->status,
        ];
    }
}
