<?php

use App\Models\StaffMember;
use App\Models\Project;
use App\Models\Status;

describe('Project Dashboard', function () {
    beforeEach(function () {
        $this->seed();
        loginAsUser();
    });

    afterEach(function () {});

    // verifies that the main dashboard page loads successfully and provides the frontend with the essential datasets
    test('load main page with all projects', function () {

        $project = Project::where('group_code', config('tasktrail.home_group'))->first();
        $status = Status::first();

        expect($status)->not->toBeNull();
        expect($project)->not->toBeNull();

        $response = $this->get(route(name: 'tasktrail.projects.index'));

        $response->assertInertia(fn ($page) => $page
            ->component('Dashboard')
            ->has('projects')
            ->has('statuses')
            ->has('directoryProjects')
            ->has('favorites')
        );
    });
    test('lists projects owned by other groups that the home group has requested', function () {
        $requested = \App\Models\RequestingGroup::where('group_code', config('tasktrail.home_group'))
            ->pluck('project_code');

        expect($requested)->not->toBeEmpty();

        $response = $this->get(route(name: 'tasktrail.projects.index'));

        $listed = collect($response->viewData('page')['props']['projects'])->pluck('project_code');

        expect($listed)->toContain(...$requested->all());
    });

    test('add one favorite project', function () {
        // Create a test user
        $user = StaffMember::create([
            'name' => 'Test User',
            'display_name' => 'Test User Display',
            'directory_id' => 'temp-directory-id',
        ]);

        $this->actingAs($user);

        $project = Project::first();

        // Add the project to favorites
        $response = $this->post(route('tasktrail.projects.favorite.store', ['project' => $project->project_code]));

        $response->assertRedirect();

        // Check that it was added
        $this->assertDatabaseHas('favorite_projects', [
            'directory_id' => $user->id,
            'project_code' => $project->project_code,
        ]);
    });
    test('remove one favorite project', function () {
        // Create a test user
        $user = StaffMember::create([
            'name' => 'Test User',
            'display_name' => 'Test User Display',
            'directory_id' => 'temp-directory-id',
        ]);
        $this->actingAs($user);

        $project = Project::first();

        // Add the project to favorites (to be removed)
        $response = $this->post(route('tasktrail.projects.favorite.store', ['project' => $project->project_code]));

        // Ensure it was added
        $this->assertDatabaseHas('favorite_projects', [
            'directory_id' => $user->id,
            'project_code' => $project->project_code,
        ]);

        // Remove the favorite
        $response = $this->delete(route('tasktrail.projects.favorite.destroy', ['project' => $project->project_code]));

        $response->assertRedirect();

        // Check that it was removed
        $this->assertDatabaseMissing('favorite_projects', [
            'directory_id' => $user->id,
            'project_code' => $project->project_code,
        ]);
    });

});
