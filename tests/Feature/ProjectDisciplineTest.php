<?php

use App\Models\StaffMember;
use App\Models\ProjectDiscipline;

describe('project disciplines', function () {
    beforeEach(function () {
        $this->seed();
        loginAsUser();
    });

    test('saves the disciplines when an existing lead is sent back unchanged', function () {
        $kept = ProjectDiscipline::whereNotNull('lead_id')->firstOrFail();
        // The model has a public $lead property that hides the relation, so the relation is queried directly.
        $keptLead = $kept->lead()->firstOrFail();
        $changed = ProjectDiscipline::where('project_code', $kept->project_code)
            ->where('id', '!=', $kept->id)
            ->firstOrFail();
        $newLead = StaffMember::where('id', '!=', $changed->lead_id)->firstOrFail();

        $others = ProjectDiscipline::where('project_code', $kept->project_code)
            ->whereNotIn('id', [$kept->id, $changed->id])
            ->get()
            ->map(fn (ProjectDiscipline $discipline) => ['discipline_id' => $discipline->discipline_id])
            ->all();

        $response = $this->put(route('tasktrail.projectDisciplines.updateBulk', $kept->project_code), [
            'projectDisciplines' => [
                // The page sends an untouched lead exactly as it received it, timestamps included.
                ['discipline_id' => $kept->discipline_id, 'lead' => $keptLead->toArray()],
                ['discipline_id' => $changed->discipline_id, 'lead' => [
                    'directory_id' => $newLead->directory_id,
                    'display_name' => $newLead->display_name,
                    'email' => $newLead->email,
                ]],
                ...$others,
            ],
        ]);

        $response->assertRedirect();
        $response->assertSessionHasNoErrors();

        expect($kept->fresh()->lead_id)->toBe($keptLead->id);
        expect($changed->fresh()->lead_id)->toBe($newLead->id);
    });

    test('does not let the request change who is an administrator', function () {
        $projectDiscipline = ProjectDiscipline::whereHas('lead', fn ($query) => $query->where('is_admin', false))
            ->firstOrFail();
        $lead = $projectDiscipline->lead()->firstOrFail();

        $this->put(route('tasktrail.projectDisciplines.updateBulk', $projectDiscipline->project_code), [
            'projectDisciplines' => ProjectDiscipline::where('project_code', $projectDiscipline->project_code)
                ->get()
                ->map(fn (ProjectDiscipline $discipline) => [
                    'discipline_id' => $discipline->discipline_id,
                    'lead' => $discipline->id === $projectDiscipline->id
                        ? [...$lead->toArray(), 'is_admin' => true]
                        : null,
                ])
                ->all(),
        ])->assertRedirect();

        expect($lead->fresh()->is_admin)->toBeFalse();
    });
});
