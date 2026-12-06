<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ProjectDiscipline extends Model
{
    protected $fillable = [
        'project_code',
        'discipline_id',
        'lead',
    ];

    public $lead;

    public function project()
    {
        return $this->belongsTo(Project::class, 'project_code', 'project_code');
    }

    public function discipline()
    {
        return $this->belongsTo(Discipline::class);
    }

    public function lead()
    {
        return $this->belongsTo(StaffMember::class, 'lead_id', 'id');
    }
}
