<?php

return [

    'ai' => [
        // OpenAI-compatible endpoint (works with OpenAI, Azure gateways, OpenRouter, etc.)
        'base_url' => env('RAG_AI_BASE_URL', 'https://api.openai.com/v1'),
        'api_key' => env('RAG_AI_KEY'),
        'embedding_model' => env('RAG_EMBEDDING_MODEL', 'text-embedding-3-small'),
        'chat_model' => env('RAG_CHAT_MODEL', 'gpt-4o-mini'),
        'dimensions' => (int) env('RAG_EMBEDDING_DIMENSIONS', 1536),
    ],

    'chunks' => [
        'size' => 800,
        'overlap' => 100,
        'batch_size' => 50,
    ],

    'search' => [
        'top_k' => 5,
        // Tuned for text-embedding-3-small: relevant chunks sit at cosine
        // distance 0.4–0.7; unrelated questions score ~0.8+. The RagAgent
        // still refuses to answer when the context lacks the answer.
        'similarity' => 0.3,
    ],

    'cache' => [
        'similarity' => 0.95,
        'ttl_days' => 7,
        'mcp_ttl_minutes' => 60,
    ],

    'usage' => [
        // Cost rates per 1M tokens, keyed by the configured model names.
        'rates' => [
            'openai/gpt-4o-mini' => ['input' => 0.15, 'output' => 0.60],
            'openai/text-embedding-3-small' => ['input' => 0.02, 'output' => 0.0],
        ],
        'default_input' => 0.0,
        'default_output' => 0.0,
    ],

    'mcp' => [
        'url' => env('RAG_MCP_URL'),
        'timeout' => (int) env('RAG_MCP_TIMEOUT', 10),
    ],

];
