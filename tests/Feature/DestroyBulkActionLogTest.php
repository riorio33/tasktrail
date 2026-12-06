<?php

use App\Models\ActionLog;

describe('bulk delete action logs', function () {
    beforeEach(function () {
        $this->seed(); // Seed DB with test data
        loginAsUser(); // Ensure you're authenticated
    });

    test('deletes multiple tasks', function () {
        // Fetch two distinct action logs that have no expert/peer consult FK dependencies
        $log1 = ActionLog::whereDoesntHave('experts')->whereDoesntHave('peers')->inRandomOrder()->first();
        $log2 = ActionLog::whereDoesntHave('experts')->whereDoesntHave('peers')->where('id', '!=', $log1->id)->inRandomOrder()->first();

        expect($log1)->not()->toBeNull();
        expect($log2)->not()->toBeNull();

        // Sanity check: They exist before deletion
        $this->assertDatabaseHas('action_logs', ['id' => $log1->id]);
        $this->assertDatabaseHas('action_logs', ['id' => $log2->id]);

        // Perform the bulk delete (now sending flat array of IDs)
        $response = $this->delete(route('tasktrail.actionlog.destroyBulk'), [
            'ids' => [$log1->id, $log2->id],
        ]);

        // Assert they were deleted
        $this->assertDatabaseMissing('action_logs', ['id' => $log1->id]);
        $this->assertDatabaseMissing('action_logs', ['id' => $log2->id]);

        $response->assertStatus(302);
    });

    test('fails if IDs are missing or invalid', function () {
        $response = $this->delete(route('tasktrail.actionlog.destroyBulk'), [
            'ids' => [999999, 'not-an-id'],
        ]);

        $response->assertSessionHasErrors([
            'ids.0',
            'ids.1',
        ]);

        $response->assertStatus(302);
    });
});
