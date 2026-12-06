<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\ProjectCategory;
use App\Http\Controllers\Controller;


class ProjectCategoryController extends Controller
{
    public function getProjectCategories($projectId)
    {
        $views = ProjectCategory::where('project_id', $projectId)->get();
        return response()->json($views);
    }

    public function getProjectCategory($id)
    {
        $userView = ProjectCategory::find($id);
        if ($userView) {
            return back();
        } else {
            return response()->json('Project category not found!', 404);
        }
    }

    public function addProjectCategory(Request $request)
    {
        $userView = new ProjectCategory([
            'project_id' => $request->input('projectId'),
            'name' => $request->input('name')
        ]);
        $userView->save();
        return back();
    }

    public function updateProjectCategory(Request $request, $id)
    {
        $userView = ProjectCategory::find($id);
        $data = $request->all();
        $userView->update($data);
        return back();
    }

    public function deleteProjectCategory($id)
    {
        $userView = ProjectCategory::find($id);
        $userView->delete();
        return back();
    }
}