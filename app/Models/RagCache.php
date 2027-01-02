<?php

namespace App\Models;

use App\Casts\AsVector;
use Database\Factories\RagCacheFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $user_id
 * @property string $question
 * @property string $answer
 * @property string $source
 * @property list<array{title: string}>|null $sources
 * @property list<float> $question_embedding
 * @property Carbon $expires_at
 * @property Carbon $created_at
 * @property Carbon $updated_at
 * @property-read User $user
 */
class RagCache extends Model
{
    /** @use HasFactory<RagCacheFactory> */
    use HasFactory;

    protected $fillable = [
        'user_id',
        'question',
        'answer',
        'source',
        'sources',
        'question_embedding',
        'expires_at',
    ];

    protected function casts(): array
    {
        return [
            'question_embedding' => AsVector::class,
            'sources' => 'array',
            'expires_at' => 'datetime',
        ];
    }

    /** @return BelongsTo<User, $this> */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function isExpired(): bool
    {
        return $this->expires_at->isPast();
    }
}
