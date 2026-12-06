<?php

namespace App\Services;

use App\Contracts\ProjectDirectory;
use App\Models\Project;
use App\Models\RequestingGroup;
use Illuminate\Database\Eloquent\ModelNotFoundException;

class ProjectRouteModelService
{
    public function __construct(private ProjectDirectory $directory) {}

    /**
     * Projects not yet tracked locally are copied in from the directory the first time they are opened.
     */
    public function getProjectByProjectCode(string $projectCode)
    {
        $project = Project::where('project_code', $projectCode)->first();
        if ($project) {
            return $project;
        }

        $fetchedProject = $this->directory->find($projectCode);
        if ($fetchedProject) {
            return $this->createProject($fetchedProject);
        }

        throw new ModelNotFoundException;
    }

    private function createProject(array $project): Project
    {
        RequestingGroup::create([
            'group_code' => config('tasktrail.home_group'),
            'project_code' => $project['project_code'],
        ]);

        return Project::create($project);
    }
}
