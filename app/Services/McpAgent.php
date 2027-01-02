<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use RuntimeException;

/**
 * External MCP fallback. Only the question ever leaves the system —
 * no document text is sent to the MCP server.
 */
class McpAgent
{
    public function search(string $question): ?string
    {
        $url = config('rag.mcp.url');

        if (! $url) {
            return null;
        }

        try {
            $response = Http::timeout((int) config('rag.mcp.timeout'))
                ->post($url, ['question' => $question]);
        } catch (ConnectionException $e) {
            Log::warning('RAG: MCP fallback timed out or is unreachable.');

            throw new RuntimeException('The external lookup service is unavailable.', 0, $e);
        }

        if ($response->failed()) {
            Log::warning('RAG: MCP fallback failed with status {status}.', ['status' => $response->status()]);

            throw new RuntimeException('The external lookup service returned an error.');
        }

        $answer = trim((string) ($response->json('answer') ?? ''));

        return $answer === '' ? null : $answer;
    }
}
