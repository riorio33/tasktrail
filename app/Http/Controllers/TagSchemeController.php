<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTagSchemeRequest;
use App\Http\Resources\TagSchemeResource;
use App\Models\Discipline;
use App\Services\TagSchemeService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Controllers\Controller;

class TagSchemeController extends Controller
{
    public function __construct(protected TagSchemeService $tagSchemeService) {}

    /**
     * Show the form for creating a new resource.
     */
    public function create(Request $request, Discipline $discipline)
    {
        $baseVersion = $request->input('base');
        $tagScheme = null;
        if ($baseVersion) {
            $tagScheme = $this->tagSchemeService->getScheme($discipline->id, $baseVersion);
        } else {
            $tagScheme = $this->tagSchemeService->getLatestScheme($discipline->id);
        }

        if (isset($tagScheme)) {
            $tagScheme = new TagSchemeResource($tagScheme);
        }

        return Inertia::render('CreateTagScheme', ['tagScheme' => $tagScheme, 'discipline' => $discipline]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreTagSchemeRequest $request, Discipline $discipline)
    {
        try {
            $this->tagSchemeService->createTagScheme($request->validated(), $discipline->id);

            return redirect(route('tasktrail.admin.discipline.index', ['discipline' => $discipline->stub]))
                ->with('success', 'Tag scheme created successfully.');
        } catch (\Exception $e) {
            return back()
                ->with('error', 'Error creating tag scheme: '.$e->getMessage());
        }
    }
}
