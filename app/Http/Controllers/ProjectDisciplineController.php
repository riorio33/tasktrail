<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateProjectDisciplinesRequest;
use App\Models\StaffMember;
use App\Models\Project;
use App\Http\Controllers\Controller;
use Illuminate\Support\Arr;

class ProjectDisciplineController extends Controller
{
    public function updateBulk(UpdateProjectDisciplinesRequest $request, Project $project)
    {
        $validated = $request->validated();

        $existing = $project->projectDisciplines()->get();
        $incoming = array_column($validated['projectDisciplines'], 'discipline_id');
        foreach ($existing as $discipline) {
            if (!in_array($discipline->discipline_id, $incoming)) {
                $discipline->delete();
            }
        }

        foreach ($validated['projectDisciplines'] as &$projectDiscipline) {
            if (isset($projectDiscipline['lead'])) {
                // An unchanged lead is sent back as a whole user record; only these fields are the client's to set.
                StaffMember::upsert(
                    Arr::only($projectDiscipline['lead'], ['directory_id', 'display_name', 'email']),
                    ['directory_id']
                );
                $lead_id = StaffMember::firstWhere('directory_id', $projectDiscipline['lead']['directory_id'])->id;
                $projectDiscipline['lead_id'] = $lead_id;
            } else {
                $projectDiscipline['lead_id'] = null;
            }
            unset($projectDiscipline['lead']);
        }

        $project->projectDisciplines()->upsert($validated['projectDisciplines'], ['project_code', 'discipline_id'], ['lead_id']);

        return redirect()->back();
    }
}
