<?php

namespace App\Http\Controllers;

use App\Http\Resources\TagSchemeResource;
use App\Models\Discipline;
use App\Services\TagSchemeService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Controllers\Controller;

class DisciplineAdminController extends Controller
{
    public function __construct(private TagSchemeService $tagSchemeService) {}

    public function index(Request $request, Discipline $discipline)
    {
        $tagSchemes = $discipline
            ->tagSchemes
            ->sortByDesc('version')
            ->values()
            ->all();

        $version = $request->input('v');
        if ($version) {
            $tagScheme = $this->tagSchemeService->getScheme($discipline->id, $version);
        } else {
            $tagScheme = $this->tagSchemeService->getLatestScheme($discipline->id);
        }

        if (isset($tagScheme)) {
            $tagScheme = new TagSchemeResource($tagScheme);
        }

        return Inertia::render('DisciplineAdmin', [
            'admins' => $discipline->admins,
            'tagSchemes' => $tagSchemes,
            'tagScheme' => $tagScheme,
            'discipline' => $discipline,
        ]);
    }
}
