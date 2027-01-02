<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

class EmbeddingService
{
    /**
     * @return list<float>
     */
    public function embed(string $text, ?int $userId = null): array
    {
        return $this->embedBatch([$text], $userId)[0];
    }

    /**
     * @param  list<string>  $texts
     * @return list<list<float>>
     */
    public function embedBatch(array $texts, ?int $userId = null): array
    {
        if ($texts === []) {
            return [];
        }

        try {
            $response = Http::baseUrl(config('rag.ai.base_url'))
                ->timeout(120)
                ->withToken((string) config('rag.ai.api_key'))
                ->post('/embeddings', [
                    'model' => config('rag.ai.embedding_model'),
                    'input' => $texts,
                    'dimensions' => config('rag.ai.dimensions'),
                ]);
        } catch (ConnectionException $e) {
            throw new RuntimeException('The AI embedding service is unreachable.', 0, $e);
        }

        if ($response->status() === 401 || $response->status() === 403) {
            Log::error('RAG: embedding request rejected with status {status}.', ['status' => $response->status()]);

            throw new RuntimeException('The AI API key was rejected. Check the configured credentials.');
        }

        if ($response->failed()) {
            Log::error('RAG: embedding request failed with status {status}.', ['status' => $response->status()]);

            throw new RuntimeException('The AI embedding service returned an error.');
        }

        $embeddings = array_values(array_map(
            fn (array $item) => array_values(array_map('floatval', $item['embedding'])),
            $response->json('data') ?? [],
        ));

        if (count($embeddings) !== count($texts)) {
            throw new RuntimeException('The AI embedding service returned an unexpected number of results.');
        }

        if ($userId !== null) {
            app(UsageLogger::class)->log(
                $userId,
                'embedding',
                (string) config('rag.ai.embedding_model'),
                (array) $response->json('usage', []),
            );
        }

        return $embeddings;
    }
}
