<?php

use App\Models\ActionLog;
use App\Models\StaffMember;

describe('update action log', function () {
    beforeEach(function () {
        $this->seed();
        loginAsUser();
    });

    afterEach(function () {});

    test('updates task', function () {
        $log = ActionLog::first();
        expect($log->action)->not->toBe('test create 1');
        $response = $this->patch(route('tasktrail.actionlog.update', ['actionLog' => $log->id]), [
            'action' => 'test create 1',
        ]);
        $response->assertValid();

        $updatedLog = ActionLog::find($log->id);
        expect($updatedLog->action)->toBe('test create 1');

        $response->assertStatus(302);
    });

    test('creates assignee if necessary', function () {
        $log = ActionLog::first();
        $assignee = StaffMember::firstWhere('directory_id', 'fake assignee');
        expect($assignee)->toBe(null);
        $response = $this->patch(route('tasktrail.actionlog.update', ['actionLog' => $log->id]), [
            'assignee' => [
                'directory_id' => 'fake assignee',
                'display_name' => 'Fake Assignee',
            ],
        ]);
        $response->assertValid();

        $assignee = StaffMember::firstWhere('directory_id', 'fake assignee');
        $this->assertModelExists($assignee);

        $response->assertStatus(302);
    });

    test('creates checker if necessary', function () {
        $log = ActionLog::first();
        $checker = StaffMember::firstWhere('directory_id', 'fake checker');
        expect($checker)->toBe(null);
        $response = $this->patch(route('tasktrail.actionlog.update', ['actionLog' => $log->id]), [
            'checker' => [
                'directory_id' => 'fake checker',
                'display_name' => 'Fake Checker',
            ],
        ]);
        $response->assertValid();

        $checker = StaffMember::firstWhere('directory_id', 'fake checker');
        $this->assertModelExists($checker);

        $response->assertStatus(302);
    });

    test('allows assignee to be set null', function () {
        $actionLog = ActionLog::whereNotNull('assignee_id')->first();
        expect($actionLog->assignee)->not->toBe(null);
        $response = $this->patch(route('tasktrail.actionlog.update', ['actionLog' => $actionLog->id]), [
            'assignee' => null,
        ]);
        $response->assertValid();

        $actionLog = ActionLog::find($actionLog->id);
        expect($actionLog->assignee)->toBe(null);

        $response->assertStatus(302);
    });

    test('allows checker to be set null', function () {
        $actionLog = ActionLog::whereNotNull('checker_id')->first();
        expect($actionLog->checker)->not->toBe(null);
        $response = $this->patch(route('tasktrail.actionlog.update', ['actionLog' => $actionLog->id]), [
            'checker' => null,
        ]);
        $response->assertValid();

        $actionLog = ActionLog::find($actionLog->id);
        expect($actionLog->checker)->toBe(null);

        $response->assertStatus(302);
    });
});
