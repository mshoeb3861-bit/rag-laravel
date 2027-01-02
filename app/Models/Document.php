<?php

namespace App\Models;

use App\Enums\DocumentStatus;
use Database\Factories\DocumentFactory;
use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $title
 * @property string $file_path
 * @property string $original_file_name
 * @property int $file_size
 * @property string|null $mime_type
 * @property DocumentStatus $status
 * @property string|null $failure_reason
 * @property int $chunk_count
 * @property Carbon|null $processed_at
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property-read User $user
 * @property-read HasMany<DocumentChunk, $this> $chunks
 */
class Document extends Model
{
    /** @use HasFactory<DocumentFactory> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'title',
        'file_path',
        'original_file_name',
        'file_size',
        'mime_type',
        'status',
        'failure_reason',
        'chunk_count',
        'processed_at',
    ];

    protected function casts(): array
    {
        return [
            'status' => DocumentStatus::class,
            'file_size' => 'integer',
            'chunk_count' => 'integer',
            'processed_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /** @return HasMany<DocumentChunk, $this> */
    public function chunks(): HasMany
    {
        return $this->hasMany(DocumentChunk::class)->orderBy('chunk_index');
    }

    /**
     * @param  Builder<Document>  $query
     */
    #[Scope]
    protected function forUser(Builder $query, int $userId): void
    {
        $query->where('user_id', $userId);
    }

    public function markProcessing(): void
    {
        $this->forceFill([
            'status' => DocumentStatus::Processing,
            'failure_reason' => null,
        ])->save();
    }

    public function markReady(int $chunkCount): void
    {
        $this->forceFill([
            'status' => DocumentStatus::Ready,
            'chunk_count' => $chunkCount,
            'failure_reason' => null,
            'processed_at' => now(),
        ])->save();
    }

    public function markFailed(string $reason): void
    {
        $this->forceFill([
            'status' => DocumentStatus::Failed,
            'failure_reason' => $reason,
            'chunk_count' => 0,
        ])->save();
    }
}
