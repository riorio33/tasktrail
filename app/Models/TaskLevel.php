<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Scope;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use App\Models\ActionLog;
use App\Models\Project;

class TaskLevel extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'path',
        'order',
        'project_code'
    ];

    public function actionlogs()
    {
        return $this->hasMany(ActionLog::class, 'tasklevel_id', 'id');
    }


    public function project()
    {
        return $this->belongsTo(Project::class, 'project_code');
    }

    #[Scope]
    protected function whereDepth(Builder $query, $depth)
    {
        return $query->whereRaw("LENGTH(path) - LENGTH(REPLACE(path, '.', '')) = ?", [$depth]);
    }

    #[Scope]
    protected function orderByDepth(Builder $query)
    {
        return $query->orderByRaw("LENGTH(path) - LENGTH(REPLACE(path, '.', ''))");
    }
}
