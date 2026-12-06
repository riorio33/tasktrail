<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Stage extends Model
{
    use HasFactory;

    protected $fillable = [
        'title', 'project_code', 'listOrder', 'locked'
    ];

    public function actionLogs()
    {
        return $this->hasMany(ActionLog::class);
    }

    public function project()
    {
        return $this->belongsTo(Project::class, "project_code");
    }

    public function toggleLock()
    {
        $this->locked = !$this->locked;
        return $this;
    }
}
