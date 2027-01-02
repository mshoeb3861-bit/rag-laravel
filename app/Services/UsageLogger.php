<?php

namespace App\Services;

use App\Models\RagUsageLog;

class UsageLogger
{
    /**
     * Record one AI API call with its token usage and estimated cost.
     *
     * @param  array<string, mixed>  $usage
     */
    public function log(int $userId, string $operation, string $model, array $usage = []): void
    {
        $promptTokens = (int) ($usage['prompt_tokens'] ?? 0);
        $completionTokens = (int) ($usage['completion_tokens'] ?? 0);
        $totalTokens = (int) ($usage['total_tokens'] ?? 0) ?: $promptTokens + $completionTokens;

        $rates = config('rag.usage.rates.'.$model);

        $inputRate = (float) ($rates['input'] ?? config('rag.usage.default_input'));
        $outputRate = (float) ($rates['output'] ?? config('rag.usage.default_output'));

        $cost = ($promptTokens / 1_000_000) * $inputRate
            + ($completionTokens / 1_000_000) * $outputRate;

        RagUsageLog::query()->create([
            'user_id' => $userId,
            'operation' => $operation,
            'model' => $model,
            'prompt_tokens' => $promptTokens,
            'completion_tokens' => $completionTokens,
            'total_tokens' => $totalTokens,
            'cost_usd' => $cost,
        ]);
    }
}
