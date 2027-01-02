<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class SearchPageController extends Controller
{
    public function __invoke(Request $request): Response
    {
        return Inertia::render('search');
    }
}
