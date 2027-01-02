<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreDocumentRequest;
use App\Jobs\ProcessDocument;
use App\Models\Document;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class DocumentUploadController extends Controller
{
    public function store(StoreDocumentRequest $request): RedirectResponse
    {
        /** @var User $user */
        $user = $request->user();

        $file = $request->file('file');

        $path = $file->store("documents/{$user->id}", 'local');

        $document = Document::create([
            'user_id' => $user->id,
            'title' => $file->getClientOriginalName(),
            'file_path' => $path,
            'original_file_name' => $file->getClientOriginalName(),
            'file_size' => $file->getSize(),
            'mime_type' => $file->getMimeType(),
            'status' => 'pending',
        ]);

        ProcessDocument::dispatch($document);

        Inertia::flash('toast', ['type' => 'success', 'message' => "Uploading \"{$document->title}\" — processing has started."]);

        return back();
    }
}
