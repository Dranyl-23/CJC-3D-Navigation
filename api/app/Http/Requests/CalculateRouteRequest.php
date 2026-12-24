<?php

namespace App\Http\Requests;

use App\Support\DomainVocab;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class CalculateRouteRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'campus_slug' => ['sometimes', 'string', 'max:120'],
            'origin_entity_id' => ['nullable', 'string', 'max:64'],
            'destination_entity_id' => ['nullable', 'string', 'max:64'],
            'origin_floor_id' => ['nullable', 'string', 'max:64'],
            'profile' => ['sometimes', 'string', Rule::in(DomainVocab::ROUTE_PROFILES)],
            'allow_provisional_preview' => ['sometimes', 'boolean'],
            'expected_graph_version' => ['nullable', 'integer', 'min:1'],
        ];
    }
}
