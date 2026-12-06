<?php

namespace App\Http\Controllers;

use App\Models\TaskLevel;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;

class TaskLevelController extends Controller
{
    /**
     * Display a listing of the resource.
     *
     */
    public function index(Request $request)
    {
        $projectCode = $request->query('project_code');

        $taskLevels = TaskLevel::when($projectCode, function ($query, $projectCode) {
            return $query->where('project_code', $projectCode);
        })->with("actionlogs")->get();

        $grouped = $this->group($taskLevels);
        return $grouped;
    }

    /**
     * Store a newly created resource in storage.
     *
     * @param  \App\Http\Requests\StoreTaskLevelRequest  $request
     */
    public function store(Request $request)
    {
        if (!$request->project_code)
            abort(400);
        $taskLevel = new TaskLevel;
        DB::transaction(function () use ($request, $taskLevel) {
            $payload = $request->all();

            //laravel default middleware stack converts empty string in request to null
            //if that has occured, we need to convert it back to empty string
            $payload['path'] = $payload['path'] ?? '';

            //the path in payload is the path of the PARENT, not the path of the new task level
            //(since the path of the new task level cannot be known before insert when the id is generated)
            $parentPath = $payload['path'];
            $siblingDepth = substr_count($parentPath, '.');

            if (strlen($parentPath) > 0) {
                //if the parentPath is not empty, this is not a top level item

                //we intend to insert the new record with the parent path first,
                //then obtain the generated id and update the record to append the id to the path
                //but there is already a record with path = parentPath (i.e. the parent)
                //and there is a unique constraint on path + project_code
                //so we append the path separator here just to ensure uniqueness
                $payload['path'] = $parentPath . '.';

                //siblingDepth should be zero for top level items
                //but otherwise it should be the count of dots in the parent path, plus one
                //e.g. if the parent path is '1', the siblings of the new record would be '1.1', '1.2', '1.3', etc.
                //and would have one dot in the path, so siblingDepth = 1
                //if the parent path is '1.2', the siblings of the new record would be '1.2.1', '1.2.2', '1.2.3', etc.
                //and would have two dots in the path, so siblingDepth = 2, and so on
                $siblingDepth++;
            }

            //reorder siblings
            TaskLevel::where('project_code', $request->project_code)
                ->where('path', 'like', $parentPath . '%')
                ->whereDepth($siblingDepth)
                ->where('order', '>=', $payload['order'])
                ->increment('order');

            $taskLevel->fill($payload);
            $taskLevel->save();

            $taskLevel->update(['path' => $taskLevel->path . $taskLevel->id]);
        });
        $taskLevel = TaskLevel::find($taskLevel->id);
        return back();
    }

    /**
     * Display the specified resource.
     *
     * @param  \App\Models\TaskLevel  $taskLevel
     * @return \Illuminate\Http\Response
     */
    public function show(TaskLevel $taskLevel)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     *
     * @param  \App\Http\Requests\UpdateTaskLevelRequest  $request
     * @param  \App\Models\TaskLevel  $taskLevel
     */
    public function update(Request $request, TaskLevel $tasklevel)
    {

        if (!$request->project_code)
            abort(400);
        DB::transaction(function () use ($request, $tasklevel) {
            $currentOrder = $tasklevel->order;
            $newOrder = $request->order;

            $currentPath = $tasklevel->path;
            $newPath = $request->path;

            $currentParentPath = substr($currentPath, 0, strrpos($currentPath, '.'));
            $newParentPath = substr($newPath, 0, strrpos($newPath, '.'));

            if ($currentParentPath != $newParentPath) {
                //if the path has changed, we need to update the path of the current record and all its descendants
                $descendants = TaskLevel::where('path', 'like', $currentPath . '.%')->get();
                $descendants->each(function ($descendant) use ($currentPath, $newPath) {
                    $descendant->update(['path' => str_replace($currentPath, $newPath, $descendant->path)]);
                });

                //reorder siblings
                //if the path has changed, the order of the former siblings would need updates to account for the removal of the current record
                $siblingDepth = substr_count($currentPath, '.');
                TaskLevel::where('project_code', $request->project_code)
                    ->where('path', 'like', $currentParentPath . '%')
                    ->whereDepth($siblingDepth)
                    ->where('order', '>', $currentOrder)
                    ->decrement('order');

                //and the order of the new siblings would need updates to account for the addition of the current record
                $siblingDepth = substr_count($newPath, '.');
                TaskLevel::where('project_code', $request->project_code)
                    ->where('path', 'like', $newParentPath . '%')
                    ->whereDepth($siblingDepth)
                    ->where('order', '>=', $newOrder)
                    ->increment('order');
            }

            if ($currentOrder != $newOrder && $currentPath == $newPath) {
                //if the order has changed, we need to reorder the siblings
                $siblingDepth = substr_count($newPath, '.');
                if ($currentOrder < $newOrder) {
                    //if the new order is greater than the current order, we need to decrement the order of the siblings between the current order and the new order
                    TaskLevel::where('project_code', $request->project_code)
                        ->where('path', 'like', $newParentPath . '%')
                        ->whereDepth($siblingDepth)
                        ->where('order', '>', $currentOrder)
                        ->where('order', '<=', $newOrder)
                        ->decrement('order');
                } else {
                    //if the new order is less than the current order, we need to increment the order of the siblings between the new order and the current order
                    TaskLevel::where('project_code', $request->project_code)
                        ->where('path', 'like', $newParentPath . '%')
                        ->whereDepth($siblingDepth)
                        ->where('order', '>=', $newOrder)
                        ->where('order', '<', $currentOrder)
                        ->increment('order');
                }
            }

            $tasklevel->update($request->all());
        });

        return back();
    }

    /**
     * Remove the specified resource from storage.
     *
     * @param  \App\Models\TaskLevel  $taskLevel
     */
    public function destroy(Request $request, TaskLevel $tasklevel)
    {
        DB::transaction(function () use ($tasklevel)  {
            // re-order siblings to account for the removal of the current record
            $parentPath = substr($tasklevel->path, 0, strrpos($tasklevel->path, '.'));
            $siblingDepth = substr_count($tasklevel->path, '.');
            TaskLevel::where('project_code', $tasklevel->project_code)
                ->where('path', 'like', $parentPath . '%')
                ->whereDepth($siblingDepth)
                ->where('order', '>', $tasklevel->order)
                ->decrement('order');

            //delete the task level and all its descendants
            $descendants = TaskLevel::where('path', 'like', $tasklevel->path . '.%')->get();
            foreach ($descendants as $descendant) {
                $descendant->delete();
            }
            $tasklevel->delete();
        });

        return back();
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
}
