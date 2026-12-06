<?php

namespace App\Services;

use App\Models\ActionLog;
use App\Models\StaffMember;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;

class ActionLogService
{
    public function store(array $actionLog): ActionLog
    {
        $prepared = $this->prepare($actionLog);

        return ActionLog::create($prepared);
    }

    public function update(ActionLog $actionLog, array $partialActionLog): bool
    {
        $prepared = $this->prepare($partialActionLog);

        return $actionLog->update($prepared);
    }

    public function storeMany(array $actionLogs): bool
    {
        $preparedLogs = collect($actionLogs)
            ->map(fn (array $log) => $this->prepare($log))
            ->toArray();

        return ActionLog::insert($preparedLogs);
    }

    public function updateMany(array $actionLogs): bool
    {
        $preparedLogs = collect($actionLogs)
        ->map(fn (array $log) => $this->prepare($log))
        ->keyBy('id');

    $logIds = $preparedLogs->keys()->toArray();

    return DB::transaction(function () use ($preparedLogs, $logIds) {

        foreach ($preparedLogs as $id => $logData) {
            ActionLog::where('id', $id)
                ->update(collect($logData)->except('id')->toArray());
        }

        return true;
    });
    }

    private function prepare(array $actionLog): array
    {
        if (array_key_exists('assignee', $actionLog)) {
            $actionLog['assignee_id'] = $this->ensureAssigneeExists($actionLog['assignee']);
            unset($actionLog['assignee']);
        }

        if (array_key_exists('checker', $actionLog)) {
            $actionLog['checker_id'] = $this->ensureCheckerExists($actionLog['checker']);
            unset($actionLog['checker']);
        }

        return $actionLog;
    }

    private function ensureAssigneeExists(?array $assignee): ?int
    {
        if (empty($assignee)) {
            return null;
        }

        StaffMember::upsert(
            Arr::except($assignee, ['created_at', 'updated_at']),
            ['directory_id']
        );

        return StaffMember::firstWhere('directory_id', $assignee['directory_id'])?->id;
    }

    private function ensureCheckerExists(?array $checker): ?int
    {
        if (empty($checker)) {
            return null;
        }

        StaffMember::upsert(
            Arr::except($checker, ['created_at', 'updated_at']),
            ['directory_id']
        );

        return StaffMember::firstWhere('directory_id', $checker['directory_id'])?->id;
    }
}
