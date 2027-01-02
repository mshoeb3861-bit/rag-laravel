<?php

namespace Database\Factories;

use App\Models\RagCache;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<RagCache>
 */
class RagCacheFactory extends Factory
{
    protected $model = RagCache::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'question' => $this->faker->sentence().'?',
            'answer' => $this->faker->paragraph(),
            'source' => 'documents',
            'sources' => [],
            'question_embedding' => array_fill(0, 1536, 0.0),
            'expires_at' => now()->addDays(7),
        ];
    }

    public function expired(): static
    {
        return $this->state(fn () => ['expires_at' => now()->subMinute()]);
    }
}
