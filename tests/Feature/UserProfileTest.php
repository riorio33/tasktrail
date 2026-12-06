<?php

use App\Contracts\StaffDirectory;

describe('User Profile Test', function () {
    beforeEach(function () {
        $this->seed();
        loginAsUser();
    });

    test("displays the user's profile page", function () {
        $this->mock(StaffDirectory::class)
            ->shouldReceive('find')
            ->with('test-directory-id')
            ->andReturn([
                'id' => 'test-directory-id',
                'displayName' => 'Test User',
                'mail' => 'test@test.com',
            ]);

        $response = $this->get(route('tasktrail.users.me'));

        $response->assertOk();
        $response->assertInertia(fn ($page) => $page
            ->component('User')
            ->has('user', fn ($userData) => $userData
                ->where('directory_id', auth()->user()->directory_id)
                ->etc()
            )
        );
    });
});
