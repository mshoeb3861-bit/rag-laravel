<?php

namespace App\Casts;

use Illuminate\Contracts\Database\Eloquent\CastsAttributes;
use Illuminate\Database\Eloquent\Model;

/**
 * Casts a pgvector column to a list of floats and back.
 *
 * Accepts either a list of floats or an already-formatted pgvector
 * literal string on the way in.
 *
 * @implements CastsAttributes<list<float>|null, list<float>|string>
 */
class AsVector implements CastsAttributes
{
    /**
     * @param  array<string, mixed>  $attributes
     * @return list<float>|null
     */
    public function get(Model $model, string $key, mixed $value, array $attributes): ?array
    {
        if ($value === null) {
            return null;
        }

        if (is_string($value)) {
            $value = json_decode($value, true) ?? [];
        }

        return array_values(array_map(
            fn ($item) => (float) $item,
            (array) $value,
        ));
    }

    /**
     * @param  array<string, mixed>  $attributes
     */
    public function set(Model $model, string $key, mixed $value, array $attributes): string
    {
        if ($value === null) {
            return '';
        }

        // Already a pgvector literal string like [0.1,0.2,...].
        if (is_string($value) && str_starts_with($value, '[')) {
            return $value;
        }

        $vector = array_map(fn ($item) => (float) $item, (array) $value);

        return '['.implode(',', $vector).']';
    }
}
