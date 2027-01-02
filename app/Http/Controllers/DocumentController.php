<?php

namespace App\Http\Controllers;

use App\Models\Document;
use App\Models\User;
use App\Services\RagService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class DocumentController extends Controller
{
    public function index(Request $request): Response
    {
        /** @var User $user */
        $user = $request->user();

        $documents = $user->documents()->latest()->get()->map(fn (Document $document) => [
            'id' => $document->id,
            'title' => $document->title,
            'status' => $document->status->value,
            'failureReason' => $document->failure_reason,
            'chunkCount' => $document->chunk_count,
            'fileSize' => $document->file_size,
            'createdAt' => $document->created_at->toISOString(),
        ]);

        return Inertia::render('documents/index', [
            'documents' => $documents,
        ]);
    }

    public function destroy(Request $request, Document $document, RagService $ragService): RedirectResponse
    {
        $this->authorize('delete', $document);

        Storage::disk('local')->delete($document->file_path);

        $document->delete();

        $ragService->clearCacheForUser($request->user());

        Inertia::flash('toast', ['type' => 'success', 'message' => "Document \"{$document->title}\" was deleted."]);

        return back();
    }
}
