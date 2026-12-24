<?php

namespace App\Http\Requests\Admin;

use App\Support\DomainVocab;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpsertPathNodeRequest extends FormRequest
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
            'building_id' => ['nullable', 'string', 'exists:buildings,id'],
            'floor_id' => ['nullable', 'string', 'exists:floors,id'],
            'label' => [$req, 'string', 'max:160'],
            'x' => [$req, 'numeric', 'between:-10000,10000'],
            'y' => ['sometimes', 'numeric', 'between:-500,500'],
            'z' => [$req, 'numeric', 'between:-10000,10000'],
            'node_type' => [$req, 'string', Rule::in(DomainVocab::NODE_TYPES)],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
            'confirm_route_impact' => ['sometimes', 'boolean'],
            'change_summary' => ['sometimes', 'string', 'max:255'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($v): void {
            $nodeType = $this->input('node_type');
            if ($nodeType !== null && in_array($nodeType, DomainVocab::INDOOR_NODE_TYPES, true)) {
                if (! $this->filled('building_id') || ! $this->filled('floor_id')) {
                    $v->errors()->add('floor_id', 'Indoor path nodes must reference both building_id and floor_id.');
                }
            }
        });
    }
}
