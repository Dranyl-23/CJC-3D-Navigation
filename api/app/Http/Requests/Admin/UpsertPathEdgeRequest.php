<?php

namespace App\Http\Requests\Admin;

use App\Models\PathNode;
use App\Support\DomainVocab;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpsertPathEdgeRequest extends FormRequest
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
            'from_node_id' => [$req, 'string', 'exists:path_nodes,id'],
            'to_node_id' => [$req, 'string', 'exists:path_nodes,id', 'different:from_node_id'],
            'distance_m' => [$req, 'numeric', 'gt:0', 'max:5000'],
            'edge_type' => [$req, 'string', Rule::in(DomainVocab::EDGE_TYPES)],
            'directionality' => ['sometimes', 'string', Rule::in(DomainVocab::DIRECTIONALITIES)],
            'accessible' => ['sometimes', 'string', Rule::in(DomainVocab::ACCESSIBLE_STATES)],
            'access_rules_json' => ['nullable', 'array'],
            'access_rules_json.access' => ['sometimes', 'string', Rule::in(['public', 'staff_only'])],
            'label' => ['nullable', 'string', 'max:160'],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
            'confirm_route_impact' => ['sometimes', 'boolean'],
            'change_summary' => ['sometimes', 'string', 'max:255'],
        ];
    }

    public function withValidator($validator): void
    {
        $validator->after(function ($v): void {
            $edgeType = $this->input('edge_type');
            $accessible = $this->input('accessible');

            if ($edgeType === 'stairs' && $accessible === 'yes') {
                $v->errors()->add('accessible', 'A stairs edge cannot be marked as step-free accessible=yes.');
            }

            // Verify A* heuristic admissibility: distance_m >= 3D Euclidean distance (0.05m tolerance)
            if ($this->filled('from_node_id') && $this->filled('to_node_id') && $this->filled('distance_m')) {
                $from = PathNode::find($this->input('from_node_id'));
                $to = PathNode::find($this->input('to_node_id'));
                if ($from && $to) {
                    $euclid = sqrt(
                        ($to->x - $from->x) ** 2 +
                        ($to->y - $from->y) ** 2 +
                        ($to->z - $from->z) ** 2
                    );
                    if ((float) $this->input('distance_m') + 0.05 < $euclid) {
                        $v->errors()->add(
                            'distance_m',
                            sprintf('distance_m must be >= 3D Euclidean distance (%.2f m) to keep A* heuristic admissible.', $euclid)
                        );
                    }
                }
            }
        });
    }
}
