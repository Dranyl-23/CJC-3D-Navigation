<?php

namespace App\Http\Requests\Admin;

use App\Support\DomainVocab;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UploadAssetRequest extends FormRequest
{
    public function authorize(): bool
    {
        return (bool) $this->user()?->hasPermission('assets.upload');
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            // Explicitly forbid arbitrary remote URL injection
            'remote_url' => ['prohibited'],
            'file_url' => ['prohibited'],
            'runtime_file' => ['prohibited'],
            'url' => ['prohibited'],
            'file' => ['required', 'file', 'max:25600'], // 25 MB max
            'entity_id' => ['nullable', 'string', 'max:64'],
            'render_mode' => ['sometimes', 'string', Rule::in(['glb', 'image', 'document'])],
            'version' => ['sometimes', 'string', 'max:64'],
            'source' => ['sometimes', 'string', 'max:255'],
            'license' => ['sometimes', 'string', 'max:120'],
            'confidence' => ['sometimes', 'string', Rule::in(DomainVocab::CONFIDENCE_LEVELS)],
            'status' => ['sometimes', 'string', Rule::in(DomainVocab::STATUSES)],
            'metadata_json' => ['nullable', 'array'],
        ];
    }
}
