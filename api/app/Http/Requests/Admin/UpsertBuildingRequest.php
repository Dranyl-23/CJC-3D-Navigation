<?php

namespace App\Http\Requests\Admin;

use App\Support\DomainVocab;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpsertBuildingRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->hasPermission('content.write');
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        $isUpdate = $this->isMethod('PATCH') || $this->isMethod('PUT');
        $req = $isUpdate ? 'sometimes' : 'required';

        return [
            'id' => ['sometimes', 'string', 'max:64', 'regex:/^[a-z0-9\-_]+$/i'],
            'campus_id' => [$req, 'string', 'exists:campuses,id'],
            'name' => [$req, 'string', 'max:180'],
            'code' => ['nullable', 'string', 'max:32'],
            'aliases_json' => ['nullable', 'array', 'max:20'],
            'aliases_json.*' => ['string', 'max:100'],
            'category' => ['sometimes', 'string', Rule::in(DomainVocab::BUILDING_CATEGORIES)],
            'category_label' => ['nullable', 'string', 'max:140'],
            'description' => ['nullable', 'string', 'max:5000'],
            'model_asset_id' => ['nullable', 'string', 'exists:media_assets,id'],
            'blockout_spec_json' => ['nullable', 'array'],
            'footprint_geojson' => ['nullable', 'array'],
            'source_references_json' => ['nullable', 'array'],
            'source_references_json.*' => ['string', 'max:120'],
            'known_unknowns_json' => ['nullable', 'array'],
            'known_unknowns_json.*' => ['string', 'max:240'],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
        ];
    }
}
