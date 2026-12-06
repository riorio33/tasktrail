<?php

namespace App\Http\Controllers;

use App\Models\ActionLog;
use App\Models\StaffMember;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use App\Http\Controllers\Controller;

class PeerConsultController extends Controller
{
    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'staff_member.directory_id' => 'required|string|max:40',
            'staff_member.email' => 'required|email',
            'staff_member.display_name' => 'required|string',
            'action_log_id' => 'required|integer',
        ]);

        $actionLog = ActionLog::findOrFail($validated['action_log_id']);
        $staffMember = StaffMember::firstOrCreate(
            ['directory_id' => $validated['staff_member']['directory_id']],
            $validated['staff_member']
        );

        // Keep this endpoint idempotent in case the peer is already linked.
        $actionLog->peers()->syncWithoutDetaching([$staffMember->id]);

        return redirect()->back();
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        // use query builder here, avoids creating a model just for this one purpose
        DB::table('action_log_peer')->where('id', $id)->delete();
    }
}
