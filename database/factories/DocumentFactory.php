<?php

namespace Database\Factories;

use App\Enums\DocumentStatus;
use App\Models\Document;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Document>
 */
class DocumentFactory extends Factory
{
    protected $model = Document::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => $this->faker->sentence(3),
            'file_path' => 'documents/'.$this->faker->uuid.'.pdf',
            'original_file_name' => $this->faker->word.'.pdf',
            'file_size' => $this->faker->numberBetween(1_000, 5_000_000),
            'mime_type' => 'application/pdf',
            'status' => DocumentStatus::Pending,
        ];
    }

    public function ready(int $chunkCount = 5): static
    {
        return $this->state(fn () => [
            'status' => DocumentStatus::Ready,
            'chunk_count' => $chunkCount,
            'processed_at' => now(),
        ]);
    }

    public function failed(string $reason = 'Processing failed'): static
    {
        return $this->state(fn () => [
            'status' => DocumentStatus::Failed,
            'failure_reason' => $reason,
            'chunk_count' => 0,
        ]);
    }
}
