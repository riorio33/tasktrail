<?php

use App\Models\ProjectDiscipline;
use App\Models\Project;
use App\Models\Stage;
use App\Models\TaskLevel;

describe('Project Import', function () {
    beforeEach(function () {
        $this->seed();
        loginAsUser();

        // Source project: must have task levels and action logs so the import has logs to copy.
        $this->sourceProject = Project::whereHas('tasklevels')
            ->whereHas('actionLogs')
            ->first();
        // Second source: a different project with task levels (for the append test)
        $this->secondSourceProject = Project::whereHas('tasklevels')
            ->where('project_code', '!=', $this->sourceProject->project_code)
            ->first();
        // Target project: must have NO task levels — pick one without, then clean its action logs
        $this->targetProject = Project::whereDoesntHave('tasklevels')
            ->first();

        // Clean the target project so import assertions work
        $targetActionLogIds = \DB::table('action_logs')
            ->where('project_code', $this->targetProject->project_code)
            ->pluck('id');
        \DB::table('action_log_expert')->whereIn('action_log_id', $targetActionLogIds)->delete();
        \DB::table('action_log_peer')->whereIn('action_log_id', $targetActionLogIds)->delete();
        \DB::table('action_logs')->where('project_code', $this->targetProject->project_code)->delete();
        \DB::table('project_disciplines')->where('project_code', $this->targetProject->project_code)->delete();

        expect($this->sourceProject)->not->toBeNull();
        expect($this->secondSourceProject)->not->toBeNull();
        expect($this->targetProject)->not->toBeNull();

        expect($this->sourceProject->actionLogs()->exists())->toBeTrue();
    });

    afterEach(function () {});

    test('correctly imports the task levels and tasks from the source project to the target project', function () {
        $sourceProject = $this->sourceProject;
        $targetProject = $this->targetProject;

        $this->assertDatabaseMissing('task_levels', ['project_code' => $targetProject->project_code]);
        $this->assertDatabaseMissing('action_logs', ['project_code' => $targetProject->project_code]);

        $response = $this->post(route('tasktrail.projects.import', ['project' => $targetProject->project_code]), [
            'source' => $sourceProject->project_code,
        ]);

        $response->assertRedirect();
        $this->assertDatabaseHas('task_levels', ['project_code' => $targetProject->project_code]);
        $this->assertDatabaseHas('action_logs', ['project_code' => $targetProject->project_code]);

        $sourceTaskLevels = TaskLevel::where('project_code', $sourceProject->project_code)
            ->with('actionLogs')
            ->orderByDepth()
            ->orderBy('order')
            ->orderBy('name')
            ->get();

        $targetTaskLevels = TaskLevel::where('project_code', $targetProject->project_code)
            ->with('actionLogs')
            ->orderByDepth()
            ->orderBy('order')
            ->orderBy('name')
            ->get();

        foreach ($sourceTaskLevels as $index => $sourceTaskLevel) {
            $targetTaskLevel = $targetTaskLevels[$index];
            expect($targetTaskLevel->name)->toBe($sourceTaskLevel->name);
            expect($targetTaskLevel->order)->toBe($sourceTaskLevel->order);

            $sourceActionLogs = $sourceTaskLevel->actionLogs->sortBy('order')->values();
            $targetActionLogs = $targetTaskLevel->actionLogs->sortBy('order')->values();

            foreach ($sourceActionLogs as $logIndex => $sourceActionLog) {
                $targetActionLog = $targetActionLogs[$logIndex];
                expect($targetActionLog->action)->toBe($sourceActionLog->action);
            }
        }

    });

    test('fails with validation error if an invalid source projectcode is supplied', function () {
        $targetProject = $this->targetProject;

        $response = $this->post(route('tasktrail.projects.import', ['project' => $targetProject->project_code]), [
            'source' => 'nonexistent',
        ]);

        $response->assertSessionHasErrors('source');
    });

    test('appends top-level task levels when importing into a project with existing task levels', function () {
        $firstSourceProject = $this->sourceProject;
        $secondSourceProject = $this->secondSourceProject;
        $targetProject = $this->targetProject;

        $this->post(route('tasktrail.projects.import', ['project' => $targetProject->project_code]), [
            'source' => $firstSourceProject->project_code,
        ]);

        $firstImportedTopLevels = TaskLevel::where('project_code', $firstSourceProject->project_code)
            ->get()
            ->filter(function ($taskLevel) {
                return substr_count($taskLevel->path, '.') === 0;
            })
            ->sortBy('order')
            ->values();

        $this->post(route('tasktrail.projects.import', ['project' => $targetProject->project_code]), [
            'source' => $secondSourceProject->project_code,
        ]);

        $secondImportedTopLevels = TaskLevel::where('project_code', $secondSourceProject->project_code)
            ->get()
            ->filter(function ($taskLevel) {
                return substr_count($taskLevel->path, '.') === 0;
            })
            ->sortBy('order')
            ->values();

        $targetTopLevels = TaskLevel::where('project_code', $targetProject->project_code)
            ->get()
            ->filter(function ($taskLevel) {
                return substr_count($taskLevel->path, '.') === 0;
            })
            ->sortBy('order')
            ->values();

        foreach ($firstImportedTopLevels as $index => $taskLevel) {
            expect($targetTopLevels[$index]->name)->toBe($taskLevel->name);
            expect($targetTopLevels[$index]->order)->toBe($taskLevel->order);
        }

        foreach ($secondImportedTopLevels as $index => $taskLevel) {
            $offsetIndex = $index + $firstImportedTopLevels->count();
            expect($targetTopLevels[$offsetIndex]->name)->toBe($taskLevel->name);
            expect($targetTopLevels[$offsetIndex]->order)->toBe($taskLevel->order + $firstImportedTopLevels->last()->order);
        }
    });

    test('copies project disciplines from the source project to the target project', function () {
        $sourceProject = $this->sourceProject;
        $targetProject = $this->targetProject;

        // Ensure the source project has at least one discipline for this test
        if (ProjectDiscipline::where('project_code', $sourceProject->project_code)->count() === 0) {
            ProjectDiscipline::create([
                'project_code' => $sourceProject->project_code,
                'discipline_id' => 1,
            ]);
        }

        $this->post(route('tasktrail.projects.import', ['project' => $targetProject->project_code]), [
            'source' => $sourceProject->project_code,
        ]);

        $sourceDisciplines = ProjectDiscipline::where('project_code', $sourceProject->project_code)
            ->orderBy('discipline_id')
            ->get();

        $targetDisciplines = ProjectDiscipline::where('project_code', $targetProject->project_code)
            ->orderBy('discipline_id')
            ->get();

        expect($targetDisciplines->count())->toBe($sourceDisciplines->count());

        foreach ($sourceDisciplines as $index => $sourceDiscipline) {
            $targetDiscipline = $targetDisciplines[$index];
            expect($targetDiscipline->discipline_id)->toBe($sourceDiscipline->discipline_id);
        }
    });

    test('copies stages from the source project to the target project', function () {
        $sourceProject = $this->sourceProject;
        $targetProject = $this->targetProject;

        $preExistingStages = Stage::where('project_code', $targetProject->project_code)
            ->pluck('title')
            ->toArray();

        $this->post(route('tasktrail.projects.import', ['project' => $targetProject->project_code]), [
            'source' => $sourceProject->project_code,
        ]);

        $sourceStages = Stage::where('project_code', $sourceProject->project_code)
            ->whereHas('actionLogs')
            ->pluck('title')
            ->toArray();

        $targetStages = Stage::where('project_code', $targetProject->project_code)
            ->pluck('title')
            ->toArray();

        foreach ($sourceStages as $stageTitle) {
            expect(in_array($stageTitle, $targetStages))->toBeTrue();
        }

        foreach ($preExistingStages as $stageTitle) {
            expect(in_array($stageTitle, $targetStages))->toBeTrue();
        }

        $uniqueTargetStages = array_unique($targetStages);
        expect(count($uniqueTargetStages))->toBe(count($targetStages));
    });
});
