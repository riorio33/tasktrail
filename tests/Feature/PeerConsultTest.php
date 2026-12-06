<?php

use App\Models\ActionLog;
use App\Models\StaffMember;

describe('peer consult', function () {
    beforeEach(function () {
        $this->seed();
        loginAsUser();
    });

    afterEach(function () {});

    test('creates peer consult with valid IDs', function () {
        $actionLog = ActionLog::first();
        $staffMember = StaffMember::first();

        $response = $this->post(route('tasktrail.peer-consult.store'), [
            'action_log_id' => (string) $actionLog->id,
            'staff_member' => [
                'directory_id' => $staffMember->directory_id,
                'display_name' => $staffMember->display_name,
                'email' => $staffMember->email ?? 'test@example.com',
            ],
        ]);

        $this->assertDatabaseHas('action_log_peer', [
            'action_log_id' => $actionLog->id,
            'staff_member_id' => $staffMember->id,
        ]);

        $response->assertStatus(302);
    });

    test('returns 404 if action log does not exist', function () {
        $staffMember = StaffMember::first();

        $response = $this->post(route('tasktrail.peer-consult.store'), [
            'action_log_id' => '999999',
            'staff_member' => [
                'directory_id' => $staffMember->directory_id,
                'display_name' => $staffMember->display_name,
                'email' => $staffMember->email ?? 'test@example.com',
            ],
        ]);

        $response->assertStatus(404);
    });

    test('creates staff member if does not exist', function () {
        $actionLog = ActionLog::first();

        $this->assertDatabaseMissing('staff_members', [
            'directory_id' => 'test-not-real',
        ]);

        $response = $this->post(route('tasktrail.peer-consult.store'), [
            'action_log_id' => (string) $actionLog->id,
            'staff_member' => [
                'directory_id' => 'test-not-real',
                'display_name' => 'John Doe',
                'email' => 'john.doe@email.com',
            ],
        ]);

        $this->assertDatabaseHas('staff_members', [
            'directory_id' => 'test-not-real',
        ]);

        $staffMember = StaffMember::firstWhere('directory_id', 'test-not-real');

        $this->assertDatabaseHas('action_log_peer', [
            'action_log_id' => $actionLog->id,
            'staff_member_id' => $staffMember->id,
        ]);

        $response->assertStatus(302);
    });

    test('returns validation errors if request body datatypes are incorrect', function () {
        $response = $this->post(route('tasktrail.peer-consult.store'), [
            'action_log_id' => 'test',
            'staff_member' => [
                'directory_id' => 123,
                'email' => 'not a valid email',
                'display_name' => 123,
            ],
        ]);

        $response->assertInvalid([
            'action_log_id',
            'staff_member.directory_id',
            'staff_member.email',
            'staff_member.display_name',
        ]);
    });

    test('deletes peer consult by id', function () {
        $peerConsult = \DB::table('action_log_peer')->first();

        $this->assertDatabaseHas('action_log_peer', [
            'id' => $peerConsult->id,
        ]);

        $this->delete(route('tasktrail.peer-consult.destroy', ['peer_consult' => $peerConsult->id]));

        $this->assertDatabaseMissing('action_log_peer', [
            'id' => $peerConsult->id,
        ]);
    });
});
