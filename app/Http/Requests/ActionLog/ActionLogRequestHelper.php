<?php

namespace App\Http\Requests\ActionLog;

use Illuminate\Validation\Rule;

class ActionLogRequestHelper
{
    public static function rules(): array
    {
        return [
            'project_code' => 'required|string',
            'action' => 'required|string',
            'comment' => 'nullable|string',
            'completed' => 'required|int',
            'stage_id' => 'required|int',
            'completed_date' => 'nullable|date',
            'response' => 'nullable|string',
            'raised_date' => 'nullable|date',
            'actionby_date' => 'nullable|date',
            'pm_closeout' => 'nullable|int',
            'status_id' => 'required|int',
            'priority' => ['nullable', Rule::in('Low', 'Medium', 'High')],
            'filepath' => 'nullable|string',
            'checked_date' => 'nullable|date',
            'tasklevel_id' => 'required|int',
            'assignee_id' => 'nullable|int',
            'checker_id' => 'nullable|int',
            'category' => 'nullable|string',
            'task_plan' => 'nullable|string',
            'discipline_id' => 'nullable|int',
            'assignee' => 'sometimes|nullable|array',
            'checker' => 'sometimes|nullable|array',
        ];
    }

    public static function attributes(): array
    {
        return [
            'project_code' => 'project',
            'action' => 'task name',
            'comment' => 'task plan',
            'completed' => 'completed',
            'stage_id' => 'stage',
            'completed_date' => 'completed date',
            'response' => 'description',
            'raised_date' => 'date raised',
            'actionby_date' => 'action by date',
            'pm_closeout' => 'PM closeout',
            'status_id' => 'status',
            'priority' => 'priority',
            'filepath' => 'filepath',
            'checked_date' => 'checked date',
            'tasklevel_id' => 'task level',
            'assignee_id' => 'assignee',
            'checker_id' => 'checker',
            'category' => 'category',
            'task_plan' => 'task plan',
            'discipline_id' => 'discipline',
        ];
    }
}
