<?php

namespace App\Services;

use App\Models\Campus;
use Illuminate\Support\Facades\Cache;

class PublicCacheInvalidator
{
    public function mapKey(string $campusSlug): string
    {
        return "cjc:public:map:{$campusSlug}";
    }

    public function manifestKey(string $campusSlug): string
    {
        return "cjc:public:manifest:{$campusSlug}";
    }

    public function invalidateCampus(?string $campusIdOrSlug = null): void
    {
        if ($campusIdOrSlug === null) {
            foreach (Campus::pluck('slug') as $slug) {
                Cache::forget($this->mapKey((string) $slug));
                Cache::forget($this->manifestKey((string) $slug));
            }

            return;
        }

        $campus = Campus::where('id', $campusIdOrSlug)->orWhere('slug', $campusIdOrSlug)->first();
        if ($campus) {
            Cache::forget($this->mapKey($campus->slug));
            Cache::forget($this->manifestKey($campus->slug));
        }
    }
}
