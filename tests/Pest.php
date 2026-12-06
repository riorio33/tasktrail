<?php

use App\Models\StaffMember;

pest()->extend(Tests\TestCase::class)
    ->use(Illuminate\Foundation\Testing\RefreshDatabase::class)
    ->in('Feature');

/**
 * Signs in a user who is not stored in the database and is not an administrator.
 */
function loginAsUser(?StaffMember $user = null): StaffMember
{
    $user = $user ?? new StaffMember(['directory_id' => 'test-directory-id']);
    $user->id = 1;
    $user->display_name = 'John';
    test()->be($user);

    return $user;
}
