<?php

namespace App\Http\Controllers;

use App\Services\RagService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    public function __invoke(Request $request, RagService $ragService): JsonResponse
    {
        $validated = $request->validate([
            'question' => ['required', 'string', 'min:3', 'max:500'],
        ], [
            'question.required' => 'Please type a question.',
            'question.min' => 'Your question must be at least 3 characters.',
            'question.max' => 'Your question must be 500 characters or fewer.',
        ]);

        $answer = $ragService->ask($request->user(), trim($validated['question']));

        return response()->json([
            'answer' => $answer->answer,
            'source' => $answer->source,
            'sources' => $answer->sources,
        ]);
    }
}
