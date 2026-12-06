<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Discipline extends Model
{
    public function leads()
    {
        return $this->hasMany(DisciplineLead::class);
    }

    public function actionLogs()
    {
        return $this->hasMany(ActionLog::class);
    }

    public function admins()
    {
        return $this->belongsToMany(StaffMember::class, 'discipline_admin');
    }

    public function tagSchemes()
    {
        return $this->hasMany(TagScheme::class);
    }
}
