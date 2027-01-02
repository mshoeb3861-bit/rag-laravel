<?php

namespace App\Jobs;

use App\Models\Document;
use App\Services\EmbeddingService;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;
use RuntimeException;
use Smalot\PdfParser\Parser;
use Throwable;

class ProcessDocument implements ShouldQueue
{
    use Dispatchable;
    use InteractsWithQueue;
    use Queueable;
    use SerializesModels;

    public int $tries = 3;

    /** @var list<int> */
    public array $backoff = [30, 120];

    public function __construct(public Document $document) {}

    public function handle(EmbeddingService $embeddings): void
    {
        $this->document->markProcessing();

        // Retries must start from a clean slate so no duplicate chunks are created.
        $this->document->chunks()->delete();

        $text = $this->extractText();

        if (trim($text) === '') {
            $this->document->markFailed(
                'No extractable text found. The file may be empty or a scanned image without a text layer.'
            );

            return;
        }

        $chunks = $this->splitIntoChunks($text);

        if ($chunks === []) {
            $this->document->markFailed('The file did not produce any content chunks.');

            return;
        }

        $batchSize = max(1, (int) config('rag.chunks.batch_size'));

        foreach (array_chunk($chunks, $batchSize) as $index => $batch) {
            $vectors = $embeddings->embedBatch($batch, $this->document->user_id);

            $this->document->chunks()->createMany(collect($batch)
                ->map(fn (string $content, int $i) => [
                    'chunk_index' => $index * $batchSize + $i,
                    'content' => $content,
                    'embedding' => $vectors[$i],
                ])
                ->all());
        }

        $this->document->markReady(count($chunks));
    }

    public function failed(Throwable $exception): void
    {
        $reason = 'Processing failed after retries: the AI service was unavailable or returned an error.';

        if ($exception instanceof RuntimeException) {
            $reason = $exception->getMessage();
        }

        Log::error('RAG: ProcessDocument permanently failed for document {id}.', [
            'id' => $this->document->id,
            'error' => $exception->getMessage(),
        ]);

        $this->document->markFailed($reason);
    }

    private function extractText(): string
    {
        $disk = Storage::disk('local');

        if (! $disk->exists($this->document->file_path)) {
            throw new RuntimeException('The uploaded file is no longer available on disk.');
        }

        if (str_ends_with(strtolower($this->document->original_file_name), '.pdf')) {
            try {
                $parser = new Parser;
                $document = $parser->parseContent($disk->get($this->document->file_path));

                return $document->getText();
            } catch (Throwable $e) {
                throw new RuntimeException('The PDF could not be parsed: '.$e->getMessage(), 0, $e);
            }
        }

        return (string) $disk->get($this->document->file_path);
    }

    /**
     * @return list<string>
     */
    private function splitIntoChunks(string $text): array
    {
        $text = preg_replace('/\s+/', ' ', $text) ?? $text;
        $text = trim($text);

        $size = (int) config('rag.chunks.size');
        $overlap = (int) config('rag.chunks.overlap');
        $step = max(1, $size - $overlap);

        $chunks = [];
        $length = mb_strlen($text);
        $start = 0;

        while ($start < $length) {
            $chunks[] = mb_substr($text, $start, $size);

            if ($start + $size >= $length) {
                break;
            }

            $start += $step;
        }

        return $chunks;
    }
}
