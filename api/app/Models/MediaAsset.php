<?php

namespace App\Models;

use App\Models\Concerns\HasStringKey;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MediaAsset extends Model
{
    use HasStringKey;

    protected $fillable = [
        'id',
        'entity_id',
        'render_mode',
        'file_path',
        'original_filename',
        'source_file',
        'mime_type',
        'size_bytes',
        'checksum',
        'version',
        'source',
        'license',
        'confidence',
        'status',
        'metadata_json',
        'uploaded_by',
    ];

    protected function casts(): array
    {
        return [
            'size_bytes' => 'integer',
            'metadata_json' => 'array',
        ];
    }

    public function uploader(): BelongsTo
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
    }
}
