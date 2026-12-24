<?php

namespace App\Http\Resources;

use App\Models\MediaAsset;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/** @mixin MediaAsset */
class MediaAssetManifestResource extends JsonResource
{
    /** @return array<string, mixed> */
    public function toArray(Request $request): array
    {
        $meta = $this->metadata_json ?? [];
        $runtimeFile = $this->render_mode === 'glb' && $this->file_path
            ? '/api/v1/assets/'.$this->id.'/file'
            : null;

        return [
            'asset_id' => $this->id,
            'entity_id' => $this->entity_id ?? '',
            'render_mode' => $this->render_mode === 'glb' ? 'glb' : 'procedural_blockout',
            'source_file' => $this->source_file,
            'runtime_file' => $runtimeFile,
            'lod_files' => $meta['lod_files'] ?? (object) [],
            'collision_proxy_file' => $meta['collision_proxy_file'] ?? null,
            'version' => $this->version,
            'dimensions' => $meta['dimensions'] ?? [
                'width_m' => null,
                'depth_m' => null,
                'height_m' => null,
                'estimated' => true,
            ],
            'coordinate_system' => $meta['coordinate_system'] ?? 'cjc-local-meters-v1',
            'confidence' => $this->confidence,
            'source_references' => $meta['source_references'] ?? [],
            'known_unknowns' => $meta['known_unknowns'] ?? [],
            'lod_levels' => $meta['lod_levels'] ?? ['blockout'],
            'texture_formats' => $meta['texture_formats'] ?? ['procedural_pbr_canvas'],
            'file_size_bytes' => (int) $this->size_bytes,
            'reviewed_by' => $meta['reviewed_by'] ?? null,
            'reviewed_at' => $meta['reviewed_at'] ?? null,
        ];
    }
}
