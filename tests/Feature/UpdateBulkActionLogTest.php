<?php

use App\Models\ActionLog;
use App\Models\StaffMember;

describe('bulk update action log', function () {
    beforeEach(function () {
        $this->seed();
        loginAsUser();
    });

    afterEach(function () {});

    test('updates multiple tasks', function () {
        $log1 = ActionLog::first();
        $log2 = ActionLog::where('id', '!=', $log1->id)->first();

        expect($log1->action)->not->toBe('bulk updated task 1');
        expect($log2->action)->not->toBe('bulk updated task 2');

        $response = $this->patch(route('tasktrail.actionlog.updateBulk'), [
            'actionLogs' => [
                [
                    'id' => $log1->id,
                    'action' => 'bulk updated task 1',
                ],
                [
                    'id' => $log2->id,
                    'action' => 'bulk updated task 2',
                ],
            ],
        ]);

        $response->assertValid();

        $updatedLog1 = ActionLog::find($log1->id);
        $updatedLog2 = ActionLog::find($log2->id);

        expect($updatedLog1->action)->toBe('bulk updated task 1');
        expect($updatedLog2->action)->toBe('bulk updated task 2');

        $response->assertStatus(302);
    });

    test('updates multiple tasks with various fields', function () {
        $log1 = ActionLog::first();
        $log2 = ActionLog::where('id', '!=', $log1->id)->first();

        $response = $this->patch(route('tasktrail.actionlog.updateBulk'), [
            'actionLogs' => [
                [
                    'id' => $log1->id,
                    'action' => 'Updated task with multiple fields',
                    'comment' => 'Updated comment',
                    'priority' => 'High',
                    'category' => 'RFI',
                    'task_plan' => 'In progress',
                ],
                [
                    'id' => $log2->id,
                    'response' => 'Updated description',
                    'actionby_date' => '2024-12-31',
                    'priority' => 'Low',
                ],
            ],
        ]);

        $response->assertValid();

        $updatedLog1 = ActionLog::find($log1->id);
        $updatedLog2 = ActionLog::find($log2->id);

        expect($updatedLog1->action)->toBe('Updated task with multiple fields');
        expect($updatedLog1->comment)->toBe('Updated comment');
        expect($updatedLog1->priority)->toBe('High');
        expect($updatedLog1->category)->toBe('RFI');
        expect($updatedLog1->task_plan)->toBe('In progress');

        expect($updatedLog2->response)->toBe('Updated description');
        // MySQL stores the date with a midnight time; SQLite keeps it as sent.
        expect($updatedLog2->actionby_date)->toStartWith('2024-12-31');
        expect($updatedLog2->priority)->toBe('Low');

        $response->assertStatus(302);
    });

    test('fails when id is missing from action log items', function () {
        $log = ActionLog::first();

        $response = $this->patch(route('tasktrail.actionlog.updateBulk'), [
            'actionLogs' => [
                [
                    'action' => 'task without id',
                ],
                [
                    'id' => $log->id,
                    'action' => 'task with id',
                ],
            ],
        ]);

        $response->assertInvalid([
            'actionLogs.0.id',
        ]);

        $response->assertStatus(302);
    });

    test('fails when actionLogs array is missing', function () {
        $response = $this->patch(route('tasktrail.actionlog.updateBulk'), []);

        $response->assertInvalid([
            'actionLogs',
        ]);

        $response->assertStatus(302);
    });

    test('fails when actionLogs is not an array', function () {
        $response = $this->patch(route('tasktrail.actionlog.updateBulk'), [
            'actionLogs' => 'not an array',
        ]);

        $response->assertInvalid([
            'actionLogs',
        ]);

        $response->assertStatus(302);
    });

    test('creates assignees if necessary during update', function () {
        $log1 = ActionLog::first();
        $log2 = ActionLog::where('id', '!=', $log1->id)->first();

        $assignee1 = StaffMember::firstWhere('directory_id', 'bulk fake assignee 1');
        $assignee2 = StaffMember::firstWhere('directory_id', 'bulk fake assignee 2');

        expect($assignee1)->toBe(null);
        expect($assignee2)->toBe(null);

        $response = $this->patch(route('tasktrail.actionlog.updateBulk'), [
            'actionLogs' => [
                [
                    'id' => $log1->id,
                    'assignee' => [
                        'directory_id' => 'bulk fake assignee 1',
                        'display_name' => 'Bulk Fake Assignee 1',
                        'email' => 'bulkfake1@example.com',
                    ],
                ],
                [
                    'id' => $log2->id,
                    'assignee' => [
                        'directory_id' => 'bulk fake assignee 2',
                        'display_name' => 'Bulk Fake Assignee 2',
                        'email' => 'bulkfake2@example.com',
                    ],
                ],
            ],
        ]);

        $response->assertValid();

        $assignee1 = StaffMember::firstWhere('directory_id', 'bulk fake assignee 1');
        $assignee2 = StaffMember::firstWhere('directory_id', 'bulk fake assignee 2');

        $this->assertModelExists($assignee1);
        $this->assertModelExists($assignee2);

        expect($assignee1->display_name)->toBe('Bulk Fake Assignee 1');
        expect($assignee2->display_name)->toBe('Bulk Fake Assignee 2');

        $response->assertStatus(302);
    });

    test('creates checkers if necessary during update', function () {
        $log1 = ActionLog::first();
        $log2 = ActionLog::where('id', '!=', $log1->id)->first();

        $checker1 = StaffMember::firstWhere('directory_id', 'bulk fake checker 1');
        $checker2 = StaffMember::firstWhere('directory_id', 'bulk fake checker 2');

        expect($checker1)->toBe(null);
        expect($checker2)->toBe(null);

        $response = $this->patch(route('tasktrail.actionlog.updateBulk'), [
            'actionLogs' => [
                [
                    'id' => $log1->id,
                    'checker' => [
                        'directory_id' => 'bulk fake checker 1',
                        'display_name' => 'Bulk Fake Checker 1',
                        'email' => 'bulkchecker1@example.com',
                    ],
                ],
                [
                    'id' => $log2->id,
                    'checker' => [
                        'directory_id' => 'bulk fake checker 2',
                        'display_name' => 'Bulk Fake Checker 2',
                        'email' => 'bulkchecker2@example.com',
                    ],
                ],
            ],
        ]);

        $response->assertValid();

        $checker1 = StaffMember::firstWhere('directory_id', 'bulk fake checker 1');
        $checker2 = StaffMember::firstWhere('directory_id', 'bulk fake checker 2');

        $this->assertModelExists($checker1);
        $this->assertModelExists($checker2);

        expect($checker1->display_name)->toBe('Bulk Fake Checker 1');
        expect($checker2->display_name)->toBe('Bulk Fake Checker 2');

        $response->assertStatus(302);
    });

    test('allows assignees to be set to null', function () {
        // Find action logs that have assignees
        $actionLog1 = ActionLog::whereNotNull('assignee_id')->first();
        $actionLog2 = ActionLog::whereNotNull('assignee_id')->where('id', '!=', $actionLog1->id)->first();

        expect($actionLog1->assignee)->not->toBe(null);
        expect($actionLog2->assignee)->not->toBe(null);

        $response = $this->patch(route('tasktrail.actionlog.updateBulk'), [
            'actionLogs' => [
                [
                    'id' => $actionLog1->id,
                    'assignee' => null,
                ],
                [
                    'id' => $actionLog2->id,
                    'assignee' => null,
                ],
            ],
        ]);

        $response->assertValid();

        $actionLog1 = ActionLog::find($actionLog1->id);
        $actionLog2 = ActionLog::find($actionLog2->id);

        expect($actionLog1->assignee)->toBe(null);
        expect($actionLog2->assignee)->toBe(null);

        $response->assertStatus(302);
    });

    test('allows checkers to be set to null', function () {
        // Find action logs that have checkers
        $actionLog1 = ActionLog::whereNotNull('checker_id')->first();
        $actionLog2 = ActionLog::whereNotNull('checker_id')->where('id', '!=', $actionLog1->id)->first();

        expect($actionLog1->checker)->not->toBe(null);
        expect($actionLog2->checker)->not->toBe(null);

        $response = $this->patch(route('tasktrail.actionlog.updateBulk'), [
            'actionLogs' => [
                [
                    'id' => $actionLog1->id,
                    'checker' => null,
                ],
                [
                    'id' => $actionLog2->id,
                    'checker' => null,
                ],
            ],
        ]);

        $response->assertValid();

        $actionLog1 = ActionLog::find($actionLog1->id);
        $actionLog2 = ActionLog::find($actionLog2->id);

        expect($actionLog1->checker)->toBe(null);
        expect($actionLog2->checker)->toBe(null);

        $response->assertStatus(302);
    });

    test('validates field types and constraints', function () {
        $response = $this->patch(route('tasktrail.actionlog.updateBulk'), [
            'actionLogs' => [
                [
                    'id' => 'not-a-number',
                    'action' => '',
                    'completed' => 'not-boolean',
                    'stage_id' => 'not-a-number',
                    'status_id' => 'not-a-number',
                    'priority' => 'Invalid Priority',
                    'category' => 1, // Invalid type, should be string
                    'task_plan' => 2, // ^^^^^^^ As above
                ],
            ],
        ]);

        $response->assertInvalid([
            'actionLogs.0.id',
            'actionLogs.0.action',
            'actionLogs.0.completed',
            'actionLogs.0.stage_id',
            'actionLogs.0.status_id',
            'actionLogs.0.priority',
            'actionLogs.0.category',
            'actionLogs.0.task_plan',
        ]);

        $response->assertStatus(302);
    });

    test('updates date fields appropriately', function () {
        $log1 = ActionLog::first();
        $log2 = ActionLog::where('id', '!=', $log1->id)->first();

        $response = $this->patch(route('tasktrail.actionlog.updateBulk'), [
            'actionLogs' => [
                [
                    'id' => $log1->id,
                    'raised_date' => '2024-01-01',
                    'actionby_date' => '2024-02-01',
                    'completed_date' => '2024-03-01',
                    'checked_date' => '2024-04-01',
                ],
                [
                    'id' => $log2->id,
                    'raised_date' => '2024-05-01',
                    'actionby_date' => '2024-06-01',
                ],
            ],
        ]);

        $response->assertValid();

        $updatedLog1 = ActionLog::find($log1->id);
        $updatedLog2 = ActionLog::find($log2->id);

        expect($updatedLog1->raised_date)->toStartWith('2024-01-01');
        expect($updatedLog1->actionby_date)->toStartWith('2024-02-01');
        expect($updatedLog1->completed_date)->toStartWith('2024-03-01');
        expect($updatedLog1->checked_date)->toStartWith('2024-04-01');

        expect($updatedLog2->raised_date)->toStartWith('2024-05-01');
        expect($updatedLog2->actionby_date)->toStartWith('2024-06-01');

        $response->assertStatus(302);
    });

    test('rejects invalid date formats', function () {
        $log = ActionLog::first();

        $response = $this->patch(route('tasktrail.actionlog.updateBulk'), [
            'actionLogs' => [
                [
                    'id' => $log->id,
                    'raised_date' => 'invalid-date',
                    'actionby_date' => '2024-13-45',
                    'completed_date' => 'not-a-date',
                    'checked_date' => '32/45/2024',
                ],
            ],
        ]);

        $response->assertInvalid([
            'actionLogs.0.raised_date',
            'actionLogs.0.actionby_date',
            'actionLogs.0.completed_date',
            'actionLogs.0.checked_date',
        ]);

        $response->assertStatus(302);
    });
});
