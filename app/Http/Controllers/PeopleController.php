<?php

namespace App\Http\Controllers;

use App\Contracts\StaffDirectory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;

/**
 * Serves the people picker and person cards from the staff directory.
 */
class PeopleController extends Controller
{
    private const AVATAR_COLOURS = ['#c2410c', '#0f766e', '#6d28d9', '#1d4ed8', '#be185d', '#4d7c0f', '#b45309', '#334155'];

    public function __construct(private StaffDirectory $staffDirectory) {}

    public function index(Request $request): JsonResponse
    {
        return response()->json($this->staffDirectory->search((string) $request->query('search', ''), 8));
    }

    public function show(string $id): JsonResponse
    {
        $person = $this->staffDirectory->find($id);

        abort_if($person === null, 404);

        return response()->json($person);
    }

    /**
     * The demo has no staff photos, so each person gets an avatar drawn from their initials.
     */
    public function photo(string $id): Response
    {
        $person = $this->staffDirectory->find($id);

        abort_if($person === null, 404);

        $initials = e(mb_strtoupper(mb_substr($person['givenName'], 0, 1).mb_substr($person['surname'], 0, 1)));
        $colour = self::AVATAR_COLOURS[crc32($person['id']) % count(self::AVATAR_COLOURS)];

        $svg = <<<SVG
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96">
                <circle cx="48" cy="48" r="48" fill="$colour"/>
                <text x="48" y="48" dy="0.35em" text-anchor="middle" font-family="Arial, sans-serif" font-size="38" font-weight="700" fill="#ffffff">$initials</text>
            </svg>
            SVG;

        return response($svg, 200, [
            'Content-Type' => 'image/svg+xml',
            'Cache-Control' => 'public, max-age=604800',
        ]);
    }
}
