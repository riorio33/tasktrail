<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ActionLog extends Model
{
    use HasFactory;

    protected $fillable = [
        'action',
        'project_code',
        'completed',
        'comment',
        'assignee_id',
        'checker_id',
        'completed_date',
        'stage_id',
        'status_id',
        'response',
        'raised_date',
        'actionby_date',
        'pm_closeout',
        'priority',
        'filepath',
        'checked_date',
        'tasklevel_id',
        'task_plan',
        'category',
        'discipline_id',
    ];

    protected $with = ['assignee', 'checker', 'discipline'];

    public function project()
    {
        return $this->belongsTo(Project::class, 'project_code', 'project_code');
    }

    public function stage()
    {
        return $this->belongsTo(Stage::class);
    }

    public function status()
    {
        return $this->belongsTo(Status::class);
    }

    public function tasklevel()
    {
        return $this->belongsTo(TaskLevel::class);
    }

    public function assignee()
    {
        return $this->belongsTo(StaffMember::class, 'assignee_id');
    }

    public function checker()
    {
        return $this->belongsTo(StaffMember::class, 'checker_id');
    }

    public function discipline()
    {
        return $this->belongsTo(Discipline::class);
    }

    public function experts()
    {
        return $this->belongsToMany(StaffMember::class, 'action_log_expert')->withPivot('id');
    }

    public function peers()
    {
        return $this->belongsToMany(StaffMember::class, 'action_log_peer')->withPivot('id');
    }
}
