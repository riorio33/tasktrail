<?php

use App\Models\StaffMember;
use App\Models\Project;
use App\Models\Stage;
use App\Models\TaskLevel;

describe('bulk store action log', function () {
    beforeEach(function () {
        $this->seed();
        loginAsUser();

        // Dynamically look up a project with task levels and stages
        $this->project = Project::whereHas('tasklevels')->whereHas('stages')->first();
        $this->stage = Stage::where('project_code', $this->project->project_code)->first();
        $this->taskLevel = TaskLevel::where('project_code', $this->project->project_code)->first();
    });

    afterEach(function () {});

    test('creates multiple tasks', function () {
        $response = $this->post(route('tasktrail.actionlog.storeBulk'), [
            'actionLogs' => [
                [
                    'project_code' => $this->project->project_code,
                    'action' => 'test create 1',
                    'completed' => 0,
                    'stage_id' => $this->stage->id,
                    'status_id' => 2,
                    'tasklevel_id' => $this->taskLevel->id,
                ],
                [
                    'project_code' => $this->project->project_code,
                    'action' => 'test create 2',
                    'completed' => 0,
                    'stage_id' => $this->stage->id,
                    'status_id' => 2,
                    'tasklevel_id' => $this->taskLevel->id,
                ],
            ],
        ]);

        $this->assertDatabaseHas('action_logs', [
            'action' => 'test create 1',
        ]);

        $this->assertDatabaseHas('action_logs', [
            'action' => 'test create 2',
        ]);

        $response->assertStatus(302);
    });

    test('does not create tasks if required fields are missing', function () {
        $response = $this->post(route('tasktrail.actionlog.storeBulk'), [
            'actionLogs' => [
                [
                    'project_code' => $this->project->project_code,
                    'action' => 'tasklevel missing',
                    'completed' => 0,
                    'stage_id' => $this->stage->id,
                    'status_id' => 2,
                ],
                [
                    'project_code' => $this->project->project_code,
                    'action' => 'status missing',
                    'completed' => 0,
                    'stage_id' => $this->stage->id,
                    'tasklevel_id' => $this->taskLevel->id,
                ],
                [
                    'project_code' => $this->project->project_code,
                    'action' => 'completed missing',
                    'stage_id' => $this->stage->id,
                    'status_id' => 2,
                    'tasklevel_id' => $this->taskLevel->id,
                ],
                [
                    'action' => 'project_code missing',
                    'completed' => 0,
                    'stage_id' => $this->stage->id,
                    'status_id' => 2,
                    'tasklevel_id' => $this->taskLevel->id,
                ],
                [
                    'project_code' => $this->project->project_code,
                    'action' => 'stage missing',
                    'completed' => 0,
                    'status_id' => 2,
                    'tasklevel_id' => $this->taskLevel->id,
                ],
                [
                    'project_code' => $this->project->project_code,
                    'completed' => 0,
                    'stage_id' => $this->stage->id,
                    'status_id' => 2,
                    'tasklevel_id' => $this->taskLevel->id,
                ],
            ],
        ]);

        $response->assertInvalid([
            'actionLogs.0.tasklevel_id',
            'actionLogs.1.status_id',
            'actionLogs.2.completed',
            'actionLogs.3.project_code',
            'actionLogs.4.stage_id',
            'actionLogs.5.action',
        ]);

        $response->assertStatus(302);

    });

    test('creates tasks with all the creatable fields, including creating assignee and checker users', function () {

        $response = $this->post(route('tasktrail.actionlog.storeBulk'), [
            'actionLogs' => [
                [
                    'project_code' => $this->project->project_code,
                    'action' => 'Load rundown test',
                    'comment' => 'test',
                    'completed' => 0,
                    'stage_id' => $this->stage->id,
                    'created_at' => '2024-06-11T10:37:02.000000Z',
                    'updated_at' => '2025-05-11T16:51:53.000000Z',
                    'completed_date' => '2025-05-01 00:00:00',
                    'response' => 'test',
                    'raised_date' => '2025-05-01 00:00:00',
                    'actionby_date' => '2024-06-08 00:00:00',
                    'pm_closeout' => 0,
                    'status_id' => 2,
                    'priority' => 'Low',
                    'filepath' => 'comments',
                    'checked_date' => '2025-05-01 00:00:00',
                    'tasklevel_id' => $this->taskLevel->id,
                    'category' => 'Coordination',
                    'task_plan' => 'Not started',
                    'discipline_id' => 2,
                    'assignee' => [
                        'directory_id' => 'fake assignee',
                        'display_name' => 'Fake Assignee',
                    ],
                    'checker' => [
                        'directory_id' => 'fake checker',
                        'display_name' => 'Fake Checker',
                    ],
                ],
            ],
        ]);

        $fakeAssignee = StaffMember::firstWhere('directory_id', 'fake assignee');
        $fakeChecker = StaffMember::firstWhere('directory_id', 'fake checker');

        $this->assertModelExists($fakeAssignee);
        $this->assertModelExists($fakeChecker);

        $this->assertDatabaseHas('action_logs',
            [
                'project_code' => $this->project->project_code,
                'action' => 'Load rundown test',
                'comment' => 'test',
                'completed' => 0,
                'stage_id' => $this->stage->id,
                'completed_date' => '2025-05-01 00:00:00',
                'response' => 'test',
                'raised_date' => '2025-05-01 00:00:00',
                'actionby_date' => '2024-06-08 00:00:00',
                'pm_closeout' => 0,
                'status_id' => 2,
                'priority' => 'Low',
                'filepath' => 'comments',
                'checked_date' => '2025-05-01 00:00:00',
                'tasklevel_id' => $this->taskLevel->id,
                'assignee_id' => $fakeAssignee->id,
                'checker_id' => $fakeChecker->id,
                'category' => 'Coordination',
                'task_plan' => 'Not started',
                'discipline_id' => 2,
            ]
        );

        $response->assertStatus(302);
    });

});
