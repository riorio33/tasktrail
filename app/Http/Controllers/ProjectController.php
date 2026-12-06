<?php

namespace App\Http\Controllers;

use Illuminate\Support\Collection;
use Inertia\Inertia;
use App\Models\RequestingGroup;
use App\Models\Project;
use App\Models\Status;
use App\Models\Stage;
use App\Models\ProjectCategory;
use App\Models\TaskLevel;
use App\Models\Discipline;
use App\Contracts\ProjectDirectory;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\Controller;

class ProjectController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request, ProjectDirectory $directory)
    {
        $homeGroup = config('tasktrail.home_group');
        $projectCodes = RequestingGroup::where('group_code', $homeGroup)->pluck('project_code');

        $projects = Project::where('group_code', $homeGroup)->orWhereIn('project_code', $projectCodes)->where('is_live', 1)->with('actionLogs.status')->get();
        $statuses = Status::get();

        $searchedProjects = [];
        if ($request->has('search')) {
            $term = $request->input('search');
            $page = $request->input('page', 1);
            $searchedProjects = collect($directory->search((string) $term, (int) $page))
                ->map(fn (array $project) => new Project($project));
        }

        $user = Auth::user();
        $favoriteProjects = $user->favoriteProjects()->with('actionLogs.status')->get();

        return Inertia::render('Dashboard', [
            'projects' => $projects,
            'statuses' => $statuses,
            'directoryProjects' => Inertia::merge($searchedProjects),
            'favorites' => $favoriteProjects,
        ]);
    }

    /**
     * Display the specified resource.
     */
    public function show(Project $project)
    {
        $projectCode = $project->project_code;
        if (! Stage::where('project_code', $projectCode)->exists()) {

            Stage::insert([
                [
                    'title' => 'Inception',
                    'listorder' => '0',
                    'project_code' => $projectCode,
                ],
                [
                    'title' => 'Stage 2',
                    'listorder' => '1',
                    'project_code' => $projectCode,
                ],
                [
                    'title' => 'Stage 3',
                    'listorder' => '2',
                    'project_code' => $projectCode,
                ],
                [
                    'title' => 'Stage 4',
                    'listorder' => '3',
                    'project_code' => $projectCode,
                ],
            ]);
        }

        $project = fn () => $project->load(
            'actionLogs',
            'stages',
            'tasklevels',
            'projectDisciplines.lead',
            'projectDisciplines.discipline'
        );
        $statuses = fn () => Status::get();
        $projectCategories = fn () => ProjectCategory::where('project_id', $projectCode)->get();
        $taskLevels = TaskLevel::when($projectCode, function ($query, $projectCode) {
            return $query->where('project_code', $projectCode);
        })->with(["actionlogs.experts", "actionlogs.peers"])->get();
        $disciplines = fn() => Discipline::get();

        $groupedTaskLevels = $this->group($taskLevels);

        $user = Auth::user();
        $isFavorite = $user->favoriteProjects()->where('favorite_projects.project_code', $projectCode)->exists();

        return Inertia::render('Tracker', [
            'projectCode' => $projectCode,
            'project' => $project,
            'statuses' => $statuses,
            'projectCategories' => $projectCategories,
            'taskLevels' => $groupedTaskLevels,
            'disciplines' => $disciplines,
            'projects' => Inertia::defer(fn () => Project::has('tasklevels')
                ->whereNot('project_code', $projectCode)
                ->get(['project_code', 'project_name'])
            ),
            'isFavorite' => $isFavorite,
        ]);
    }

    private function group(Collection $tasklevels): Collection
    {
        $tasklevels = $tasklevels->sortBy('path');

        $buildTree = function (Collection $items) {
            // Helper function to find a node in the tree by its path
            $findNode = function ($tree, $path) use (&$findNode) {
                foreach ($tree as $node) {
                    if ($node->path === $path) {
                        return $node;
                    }
                    if (isset($node->children) && !$node->children->isEmpty()) {
                        $found = $findNode($node->children, $path);
                        if ($found) {
                            return $found;
                        }
                    }
                }
                return null;
            };

            $tree = collect();

            foreach ($items as $item) {
                $pathParts = explode('.', $item->path);
                if (count($pathParts) === 1) {
                    // This is a root node
                    $item->children = collect();
                    $tree->push($item);
                } else {
                    // This is a child node, find its parent
                    $parentPath = implode('.', array_slice($pathParts, 0, -1));
                    $parentNode = $findNode($tree, $parentPath);

                    if ($parentNode) {
                        if (!isset($parentNode->children)) {
                            $parentNode->children = collect();
                        }
                        $item->children = collect();
                        $parentNode->children->push($item);
                    }
                }
            }

            return $tree;
        };

        $convertToArrays = function (Collection $collection) use (&$convertToArrays) {
            return $collection->map(function ($node) use ($convertToArrays) {
                if ($node['children']->isNotEmpty()) {
                    $node['children'] = $convertToArrays($node['children']->sortBy('order'))->values()->all();
                } else {
                    $node['children'] = [];
                }

                return $node;
            });
        };

        $tasklevels = $buildTree($tasklevels)->sortBy('order');
        return $convertToArrays($tasklevels)->values();
    }

    public function addFavorite($projectCode)
    {
        $user = Auth::user();;

        // Prevent duplicates
        $user->favoriteProjects()->syncWithoutDetaching([$projectCode]);
        return back()->with(['success' => 'Project added to favorites']);

    }

    public function removeFavorite($projectCode)
    {
        $user = Auth::user();;

        $user->favoriteProjects()->detach($projectCode);
        return back()->with(['success' => 'Project removed from favorites']);

    }
}
