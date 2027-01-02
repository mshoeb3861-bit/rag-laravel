<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\RagUsageLog;
use App\Models\TeamInvitation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $email = strtolower($user->email);

        $pendingInvitations = TeamInvitation::query()
            ->with(['inviter', 'team'])
            ->whereRaw('LOWER(email) = ?', [$email])
            ->whereNull('accepted_at')
            ->where(fn ($query) => $query
                ->whereNull('expires_at')
                ->orWhere('expires_at', '>=', now()))
            ->latest()
            ->get()
            ->map(fn (TeamInvitation $invitation) => [
                'code' => $invitation->code,
                'inviterName' => $invitation->inviter->name,
                'team' => [
                    'name' => $invitation->team->name,
                    'slug' => $invitation->team->slug,
                ],
            ]);

        $documentStats = DB::table('documents')
            ->where('user_id', $user->id)
            ->selectRaw('count(*) as total')
            ->selectRaw("count(*) filter (where status = 'ready') as ready")
            ->selectRaw("count(*) filter (where status = 'processing') as processing")
            ->selectRaw("count(*) filter (where status = 'pending') as pending")
            ->selectRaw("count(*) filter (where status = 'failed') as failed")
            ->selectRaw('coalesce(sum(chunk_count), 0) as chunk_total')
            ->selectRaw('coalesce(sum(file_size), 0) as storage_bytes')
            ->first();

        $usage = DB::table('rag_usage_logs')
            ->where('user_id', $user->id)
            ->selectRaw('count(*) as total_calls')
            ->selectRaw("count(*) filter (where operation in ('chat', 'mcp')) as answered")
            ->selectRaw("count(*) filter (where operation = 'cache_hit') as cache_hits")
            ->selectRaw("count(*) filter (where operation = 'embedding') as embedding_calls")
            ->selectRaw('coalesce(sum(prompt_tokens), 0) as prompt_tokens')
            ->selectRaw('coalesce(sum(completion_tokens), 0) as completion_tokens')
            ->selectRaw('coalesce(sum(total_tokens), 0) as total_tokens')
            ->selectRaw('coalesce(sum(cost_usd), 0) as cost_usd')
            ->first();

        $queries = (int) $usage->answered + (int) $usage->cache_hits;
        $cacheHitRate = $queries > 0 ? round(((int) $usage->cache_hits / $queries) * 100) : 0;

        $daily = DB::table('rag_usage_logs')
            ->where('user_id', $user->id)
            ->where('created_at', '>=', now()->subDays(13)->startOfDay())
            ->selectRaw('created_at::date as day')
            ->selectRaw("count(*) filter (where operation in ('chat', 'mcp', 'cache_hit')) as queries")
            ->selectRaw('coalesce(sum(total_tokens), 0) as tokens')
            ->selectRaw('coalesce(sum(cost_usd), 0) as cost_usd')
            ->groupByRaw('created_at::date')
            ->orderByRaw('created_at::date')
            ->get()
            ->keyBy(fn ($row) => (string) $row->day);

        $days = collect(range(13, 0))->map(function (int $ago) use ($daily) {
            $day = now()->subDays($ago)->toDateString();
            $row = $daily->get($day);

            return [
                'day' => $day,
                'queries' => (int) ($row->queries ?? 0),
                'tokens' => (int) ($row->tokens ?? 0),
                'cost' => round((float) ($row->cost_usd ?? 0), 6),
            ];
        });

        $recentDocuments = Document::query()
            ->where('user_id', $user->id)
            ->latest()
            ->limit(5)
            ->get(['id', 'title', 'status', 'chunk_count', 'file_size', 'created_at'])
            ->map(fn (Document $document) => [
                'id' => $document->id,
                'title' => $document->title,
                'status' => $document->status->value,
                'chunkCount' => $document->chunk_count,
                'fileSize' => $document->file_size,
                'createdAt' => $document->created_at->diffForHumans(),
            ]);

        $recentUsage = RagUsageLog::query()
            ->where('user_id', $user->id)
            ->latest()
            ->limit(8)
            ->get(['id', 'operation', 'model', 'total_tokens', 'cost_usd', 'created_at'])
            ->map(fn (RagUsageLog $log) => [
                'id' => $log->id,
                'operation' => $log->operation,
                'model' => $log->model,
                'totalTokens' => (int) $log->total_tokens,
                'cost' => (float) $log->cost_usd,
                'createdAt' => $log->created_at->diffForHumans(),
            ]);

        return Inertia::render('dashboard', [
            'pendingInvitations' => $pendingInvitations,
            'stats' => [
                'documents' => [
                    'total' => (int) $documentStats->total,
                    'ready' => (int) $documentStats->ready,
                    'processing' => (int) $documentStats->processing + (int) $documentStats->pending,
                    'failed' => (int) $documentStats->failed,
                ],
                'chunks' => (int) $documentStats->chunk_total,
                'storageBytes' => (int) $documentStats->storage_bytes,
                'queries' => $queries,
                'cacheHitRate' => $cacheHitRate,
                'promptTokens' => (int) $usage->prompt_tokens,
                'completionTokens' => (int) $usage->completion_tokens,
                'totalTokens' => (int) $usage->total_tokens,
                'embeddingCalls' => (int) $usage->embedding_calls,
                'totalCost' => round((float) $usage->cost_usd, 6),
                'daily' => $days->all(),
                'recentDocuments' => $recentDocuments->all(),
                'recentUsage' => $recentUsage->all(),
            ],
        ]);
    }
}
