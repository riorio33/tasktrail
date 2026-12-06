<?php

namespace App\Http\Controllers;

use App\Models\ActionLog;
use App\Models\ProjectCategory;
use App\Models\ProjectDiscipline;
use App\Models\Project;
use App\Models\Status;
use App\Models\TaskLevel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;

class ProjectImportController extends Controller
{
    private Project $targetProject;

    private Status $defaultActionLogStatus;

    private ?int $startOrder;

    public function import(Request $request, Project $project)
    {
        $validated = $request->validate([
            'source' => 'exists:projects,project_code',
        ]);

        $this->init(targetProject: $project);

        DB::transaction(function () use ($validated) {

            $this->importProjectDisciplines(sourceProjectCode: $validated['source']);
            $this->targetProject->load('projectDisciplines');

            $taskLevels = $this->getSourceTaskLevels(sourceProjectCode: $validated['source']);
            $idMap = [];

            foreach ($taskLevels as $taskLevel) {
                $toTaskLevel = $this->importTaskLevel(sourceTaskLevel: $taskLevel, idMap: $idMap);
                $idMap[$taskLevel->id] = $toTaskLevel->id;

                foreach ($taskLevel->actionlogs as $actionLog) {
                    $this->importActionLog(sourceActionLog: $actionLog, taskLevel: $toTaskLevel);
                }
            }
        });

        return back();
    }

    private function init(Project $targetProject)
    {
        $this->targetProject = $targetProject;

        // default status for all imported actionLogs
        $this->defaultActionLogStatus = Status::firstWhere(['name' => 'Not started']);

        // always append imported levels to the end of existing levels
        $this->startOrder = TaskLevel::where('project_code', $targetProject->project_code)
            ->whereDepth(0)
            ->max('order');
    }

    private function getSourceTaskLevels(string $sourceProjectCode)
    {
        return TaskLevel::where('project_code', $sourceProjectCode)
            ->with(['actionlogs:id,tasklevel_id,action,response,category,stage_id,discipline_id,comment' => ['stage:id,title']])
            ->orderByDepth()
            ->get();
    }

    private function importTaskLevel(TaskLevel $sourceTaskLevel, array $idMap)
    {
        $fromPath = explode('.', $sourceTaskLevel->path);

        $toPath = array_map(function ($id) use ($idMap) {
            return $idMap[$id] ?? null;
        }, $fromPath);

        $toTaskLevel = $sourceTaskLevel->replicate(['id', 'project_code']);
        $toTaskLevel->project_code = $this->targetProject->project_code;
        if (count($fromPath) === 1) {
            $toTaskLevel->order += $this->startOrder;
        }

        $toTaskLevel->save();
        $ancestorsPath = implode('.', $toPath);
        $toTaskLevel->path = $ancestorsPath.$toTaskLevel->id;
        $toTaskLevel->save();

        return $toTaskLevel;
    }

    private function importActionLog(ActionLog $sourceActionLog, TaskLevel $taskLevel)
    {
        $actionLog = $sourceActionLog->replicate(['id', 'tasklevel_id', 'stage_id']);
        $this->prepareActionLog($actionLog, $taskLevel);
        $actionLog->save();
    }

    private function importProjectDisciplines(string $sourceProjectCode)
    {
        $disciplines = ProjectDiscipline::where('project_code', $sourceProjectCode)->get();

        foreach ($disciplines as $discipline) {
            ProjectDiscipline::insertOrIgnore([
                'project_code' => $this->targetProject->project_code,
                'discipline_id' => $discipline->discipline_id,
            ]);
        }
    }

    private function prepareActionLog(ActionLog $actionLog, TaskLevel $taskLevel)
    {
        $this->ensureRequiredFields($actionLog, $taskLevel);
        $this->ensureProjectDiscipline($actionLog);
        $this->ensureStage($actionLog);
        $this->ensureCategory($actionLog);
    }

    private function ensureRequiredFields(ActionLog $actionLog, TaskLevel $taskLevel)
    {
        $actionLog->project_code = $this->targetProject->project_code;
        $actionLog->tasklevel_id = $taskLevel->id;
        $actionLog->completed = 0;
        $actionLog->status_id = $this->defaultActionLogStatus->id;
    }

    private function ensureProjectDiscipline(ActionLog $actionLog)
    {
        if (isset($actionLog->discipline_id)) {
            $exists = $this->targetProject
                ->projectDisciplines
                ->contains('discipline_id', $actionLog->discipline_id);

            if (! $exists) {
                ProjectDiscipline::insertOrIgnore([
                    [
                        'project_code' => $actionLog->project_code,
                        'discipline_id' => $actionLog->discipline_id,
                    ],
                ]);
                $this->targetProject->load('projectDisciplines');
            }
        }
    }

    private function ensureStage(ActionLog $actionLog)
    {
        $existingStage = $this->targetProject
            ->stages
            ->firstWhere('title', $actionLog->stage->title);

        if (isset($existingStage)) {
            $actionLog->stage_id = $existingStage->id;
        } else {
            $stage = $this->targetProject
                ->stages()
                ->create(['title' => $actionLog->stage->title]);

            $actionLog->stage_id = $stage->id;

            $this->targetProject->setRelation(
                'stages',
                $this->targetProject->stages->push($stage)
            );
        }
    }

    private function ensureCategory(ActionLog $actionLog)
    {
        $globalCategories = ['Calculation', 'Coordination', 'RFI'];
        if (isset($actionLog->category) && ! in_array($actionLog->category, $globalCategories)) {
            ProjectCategory::create([
                'project_id' => $actionLog->project_code,
                'name' => $actionLog->category,
            ]);
        }
    }
}
