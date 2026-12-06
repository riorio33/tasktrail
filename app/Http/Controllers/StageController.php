<?php

namespace App\Http\Controllers;

use App\Models\ActionLog;
use Illuminate\Support\Facades\Log;
use App\Models\Stage;
use Illuminate\Http\Request;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use App\Http\Controllers\Controller;

class StageController extends Controller
{

    public function store(Request $request)
    {
        Stage::create($request->all());
        return back();
    }

    public function update(Stage $stage, Request $request)
    {

        $stage->update($request->all());

        return back();
    }

    public function destroy(Stage $stage, Request $request)
    {
        $stage->delete();

        return back();
    }

    public function lock(Stage $stage, Request $request)
    {
        $stage->toggleLock()->save();

        if ($request->lockStage !== 0) {

            ActionLog::where("stage_id", $stage->id)->get();
        }

        return back();
    }
}
