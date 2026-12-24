<?php

namespace App\Http\Resources;

use App\Models\Building;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin Building */
class BuildingResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'campusId' => $this->campus_id,
            'name' => $this->name,
            'code' => $this->code ?? '',
            'aliases' => $this->aliases_json ?? [],
            'category' => $this->category,
            'categoryLabel' => $this->category_label ?? $this->category,
            'description' => $this->description ?? '',
            'modelAssetId' => $this->model_asset_id ?? '',
            'blockoutSpec' => $this->blockout_spec_json,
            'floors' => $this->relationLoaded('floors')
                ? FloorResource::collection($this->floors)->resolve($request)
                : [],
            'entrances' => $this->relationLoaded('entrances')
                ? EntranceResource::collection($this->entrances)->resolve($request)
                : [],
            'confidence' => $this->confidence,
            'status' => $this->status,
            'sourceReferences' => $this->source_references_json ?? [],
            'knownUnknowns' => $this->known_unknowns_json ?? [],
        ];
    }
}
