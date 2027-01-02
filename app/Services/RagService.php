<?php

namespace App\Services;

use App\Data\RagAnswer;
use App\Models\RagCache;
use App\Models\User;
use Illuminate\Support\Facades\DB;

class RagService
{
    public function __construct(
        private readonly EmbeddingService $embeddings,
        private readonly RagAgent $agent,
        private readonly McpAgent $mcpAgent,
    ) {}

    public function ask(User $user, string $question): RagAnswer
    {
        $questionVector = $this->vectorLiteral($this->embeddings->embed($question, $user->id));

        $cached = $this->findCachedAnswer($user, $questionVector);

        if ($cached !== null) {
            app(UsageLogger::class)->log($user->id, 'cache_hit', 'none');

            return $cached;
        }

        $documentAnswer = $this->answerFromDocuments($user, $question, $questionVector);

        if ($documentAnswer !== null) {
            $this->storeInCache($user, $question, $questionVector, $documentAnswer, config('rag.cache.ttl_days'));

            return $documentAnswer;
        }

        $mcpAnswer = $this->answerFromMcp($user, $question, $questionVector);

        return $mcpAnswer ?? RagAnswer::notFound();
    }

    public function clearCacheForUser(User $user): void
    {
        RagCache::where('user_id', $user->id)->delete();
    }

    private function findCachedAnswer(User $user, string $questionVector): ?RagAnswer
    {
        $maxDistance = 1.0 - (float) config('rag.cache.similarity');

        $cached = RagCache::query()
            ->where('user_id', $user->id)
            ->where('expires_at', '>', now())
            ->whereRaw('question_embedding <=> ?::vector <= ?', [$questionVector, $maxDistance])
            ->orderByRaw('question_embedding <=> ?::vector', [$questionVector])
            ->first();

        if ($cached === null) {
            return null;
        }

        return new RagAnswer(
            answer: $cached->answer,
            source: 'cache',
            sources: $cached->sources ?? [],
        );
    }

    private function answerFromDocuments(User $user, string $question, string $questionVector): ?RagAnswer
    {
        $maxDistance = 1.0 - (float) config('rag.search.similarity');

        $vectorRows = DB::table('document_chunks')
            ->join('documents', 'documents.id', '=', 'document_chunks.document_id')
            ->where('documents.user_id', $user->id)
            ->whereRaw('document_chunks.embedding <=> ?::vector <= ?', [$questionVector, $maxDistance])
            ->orderByRaw('document_chunks.embedding <=> ?::vector', [$questionVector])
            ->limit((int) config('rag.search.top_k'))
            ->get(['document_chunks.id', 'document_chunks.content', 'documents.title']);

        // Hybrid retrieval: metadata questions ("which resume did I upload?")
        // embed far from the document content, so also match on titles.
        $titleRows = collect();

        $keywords = collect(array_filter(
            preg_split('/[^a-z0-9]+/i', strtolower($question)) ?: [],
            fn (string $word) => mb_strlen($word) >= 4,
        ))
            ->unique()
            ->values()
            ->all();

        if ($keywords !== []) {
            $titleRows = DB::table('document_chunks')
                ->join('documents', 'documents.id', '=', 'document_chunks.document_id')
                ->where('documents.user_id', $user->id)
                ->where(function ($query) use ($keywords) {
                    foreach ($keywords as $keyword) {
                        $query->orWhere('documents.title', 'ilike', '%'.$keyword.'%');
                    }
                })
                ->limit((int) config('rag.search.top_k'))
                ->get(['document_chunks.id', 'document_chunks.content', 'documents.title']);
        }

        $rows = $vectorRows->merge($titleRows)->unique('id');

        if ($rows->isEmpty()) {
            return null;
        }

        $contexts = [];

        foreach ($rows as $row) {
            $contexts[] = [
                'content' => "[From document: {$row->title}]\n".(string) $row->content,
            ];
        }

        $answer = $this->agent->answerFromContext($question, $contexts, $user->id);

        if ($answer === null) {
            return null;
        }

        $sources = [];

        foreach ($rows->pluck('title')->unique() as $title) {
            $sources[] = ['title' => (string) $title];
        }

        return new RagAnswer(
            answer: $answer,
            source: 'documents',
            sources: $sources,
        );
    }

    private function answerFromMcp(User $user, string $question, string $questionVector): ?RagAnswer
    {
        $answer = $this->mcpAgent->search($question);

        if ($answer === null) {
            return null;
        }

        // MCP answers get a short expiry; failures are never cached.
        $mcpAnswer = new RagAnswer(
            answer: $answer,
            source: 'mcp',
            sources: [['title' => 'External lookup']],
        );

        $this->storeInCache($user, $question, $questionVector, $mcpAnswer, ttlDays: 0);

        return $mcpAnswer;
    }

    private function storeInCache(
        User $user,
        string $question,
        string $questionVector,
        RagAnswer $answer,
        int $ttlDays,
    ): void {
        $expiresAt = $ttlDays > 0
            ? now()->addDays($ttlDays)
            : now()->addMinutes((int) config('rag.cache.mcp_ttl_minutes'));

        RagCache::create([
            'user_id' => $user->id,
            'question' => $question,
            'answer' => $answer->answer,
            'source' => $answer->source,
            'sources' => $answer->sources,
            'question_embedding' => $questionVector,
            'expires_at' => $expiresAt,
        ]);
    }

    /**
     * @param  list<float>  $vector
     */
    private function vectorLiteral(array $vector): string
    {
        return '['.implode(',', $vector).']';
    }
}
