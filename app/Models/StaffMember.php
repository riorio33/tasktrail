<?php

namespace App\Models;

use App\Services\Demo\DemoOrganisation;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;

/**
 * A person known to the app, identified by their ID in the staff directory.
 */
class StaffMember extends Authenticatable
{
    use HasFactory;

    protected $fillable = [
        'directory_id',
        'email',
        'display_name',
        'tutorial_disabled'
    ];

    protected $attributes = [
        'tutorial_disabled' => false,
    ];

    protected $casts = [
        'is_admin' => 'boolean',
        'tutorial_disabled' => 'boolean',
    ];

    /**
     * The shared account every visitor to the demo is signed in as.
     */
    public static function demo(): self
    {
        $person = DemoOrganisation::demoPerson();

        $user = self::firstOrCreate(
            ['directory_id' => $person['id']],
            ['display_name' => $person['displayName'], 'email' => $person['mail']],
        );

        if (! $user->is_admin) {
            $user->is_admin = true;
            $user->save();
        }

        return $user;
    }

    public function assignedActions()
    {
        return $this->hasMany(ActionLog::class, 'assignee_id');
    }

    public function checkerActions()
    {
        return $this->hasMany(ActionLog::class, 'checker_id');
    }

    public function expertConsults()
    {
        return $this->belongsToMany(ActionLog::class, 'action_log_expert')->withPivot('id');
    }

    public function peerConsults()
    {
        return $this->belongsToMany(ActionLog::class, 'action_log_peer')->withPivot('id');
    }

    public function adminDisciplines()
    {
        return $this->belongsToMany(Discipline::class, 'discipline_admin');
    }

    public function getActionsGroupedByProject()
    {
        $assignedActions = $this->assignedActions()
            ->with(['project', 'status', 'checker', 'assignee'])
            ->whereRelation('status', 'name', '<>', 'Completed')
            ->get()
            ->map(function ($actionLog) {
                $actionLog->role = 'assignee';
                return $actionLog;
            });

        $checkerActions = $this->checkerActions()
            ->with(['project', 'status', 'checker', 'assignee'])
            ->whereRelation('status', 'name', '<>', 'Completed')
            ->get()
            ->map(function ($actionLog) {
                $actionLog->role = 'checker';
                return $actionLog;
            });

        $allActions = $assignedActions->merge($checkerActions);

        $result = $allActions->groupBy('project_code')
            ->map(function (Collection $logs, $projectCode) {
                $project = $logs->first()->project;
                return [
                    'title' => $project->project_name,
                    'assigned' => $logs->where('role', 'assignee')->values(),
                    'checker' => $logs->where('role', 'checker')->values(),
                ];
            });

        return $result;
    }

    public function favoriteProjects()
    {
        return $this->belongsToMany(
            Project::class,
            'favorite_projects',
            'directory_id',
            'project_code',
        );
    }
}
