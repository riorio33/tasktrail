<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

/**
 * A project as copied from the organisation-wide project directory.
 */
class Project extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $guarded = [];

    protected $primaryKey = 'project_code';

    public $incrementing = false;

    protected $keyType = 'string';

    public function getRouteKeyName()
    {
        return 'project_code';
    }

    public function actionLogs()
    {
        return $this->hasMany(ActionLog::class, 'project_code', 'project_code');
    }

    public function stages()
    {
        return $this->hasMany(Stage::class, 'project_code', 'project_code');
    }

    public function tasklevels()
    {
        return $this->hasMany(TaskLevel::class, 'project_code', 'project_code');
    }

    public function projectDisciplines()
    {
        return $this->hasMany(ProjectDiscipline::class, 'project_code', 'project_code');
    }
}
