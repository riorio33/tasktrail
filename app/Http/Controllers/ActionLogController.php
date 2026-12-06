<?php

namespace App\Http\Controllers;

use App\Http\Requests\ActionLog\StoreActionLogRequest;
use App\Http\Requests\ActionLog\StoreBulkActionLogRequest;
use App\Http\Requests\ActionLog\UpdateActionLogRequest;
use App\Http\Requests\ActionLog\UpdateBulkActionLogRequest;
use App\Models\ActionLog;
use App\Services\ActionLogService;
use Illuminate\Http\Request;
use App\Http\Controllers\Controller;

class ActionLogController extends Controller
{
    public function index(Request $request)
    {
        return ActionLog::where('project_code', $request->project_code)->get();
    }

    public function store(StoreActionLogRequest $request, ActionLogService $actionLogService)
    {
        $actionLogService->store($request->validated());

        return back();
    }

    public function storeBulk(StoreBulkActionLogRequest $request, ActionLogService $actionLogService)
    {
        $actionLogs = $request->validated('actionLogs');
        $actionLogService->storeMany($actionLogs);

        return back();
    }

    public function update(ActionLog $actionLog, UpdateActionLogRequest $request, ActionLogService $actionLogService)
    {
        $actionLogService->update($actionLog, $request->validated());

        return back();
    }

    public function updateBulk(UpdateBulkActionLogRequest $request, ActionLogService $actionLogService)
    {
        $actionLogs = $request->validated('actionLogs');
        $actionLogService->updateMany($actionLogs);

        return back();
    }

    public function destroy(ActionLog $actionLog)
    {
        $actionLog->delete();
    }

    public function destroyBulk(Request $request)
    {
        $request->validate([
            'ids' => 'required|array',
            'ids.*' => 'integer|exists:action_logs,id',
        ]);

        ActionLog::whereIn('id', $request->input('ids'))->delete();

        return back();

    }


}
