<?php

namespace App\Http\Controllers;

use App\Contracts\StaffDirectory;
use App\Models\ActionLog;
use App\Models\StaffMember;
use App\Models\Status;
use Illuminate\Http\Request;
use Inertia\Inertia;
use App\Http\Controllers\Controller;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        //
        return Inertia::render('Users');
    }

    /**
     * Show the form for creating a new resource.
     */
    public function create()
    {
        //
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        //
    }

    /**
     * Display the specified resource.
     *
     * @return \Inertia\Response
     */
    public function show(Request $request, string $id, StaffDirectory $staffDirectory)
    {
        return $this->renderUserPage($request, $id, $staffDirectory);
    }
    
    /**
     * Display the users specific instance of the user page.
     *
     * @return \Inertia\Response
     */
    public function me(Request $request, StaffDirectory $staffDirectory)
    {
        $userDirectoryId = auth()->user()->directory_id;
        return $this->renderUserPage($request, $userDirectoryId, $staffDirectory);
    }
    
    private function renderUserPage(Request $request, string $id, StaffDirectory $staffDirectory)
    {
        // Get the user based on ID or look them up in the staff directory if needed
        $user = $this->resolveUser($id, $staffDirectory);

        if (!$user) {
            return Inertia::render('404', ['entity' => 'user']);
        }

        $statuses = Status::all();

        // Fetch assigned actions, if applicable
        $actions = $user->getActionsGroupedByProject();
        

        if ($request->input('task')) {
            $actionLog = ActionLog::where('id', $request->input('task'))->with(['experts', 'peers'])->get();
            $project = $actionLog->first()->project()->with('tasklevels')->first();
        }

        return Inertia::render('User', [
            'user' => $user,
            'actions' => $actions,
            'project' => $project ?? null,
            'statuses' => $statuses ?? null,
            'actionLog' => isset($actionLog) ? $actionLog->first() : null,
            
            
        ]);
    }

    /**
     * Show the form for editing the specified resource.
     */
    public function edit(string $id)
    {
        //
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(Request $request, string $id)
    {
        //
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(string $id)
    {
        //
    }

        /**
     * Switches the disabled status of the tutorial for a user.
     *
     * @param string $id
     */
    public function toggleTutorialStatus(string $id): void
    {
        $user = StaffMember::where('id', intval($id))->first();

        $user->tutorial_disabled = !$user->tutorial_disabled;
        $user->save();
    }

    /**
     * Resolve the user based on the ID.
     *
     * @return StaffMember|null
     */
    private function resolveUser(string $id, StaffDirectory $staffDirectory)
    {
        $user = StaffMember::where('directory_id', $id)->first();

        if ($user) {
            return $user;
        }

        // If not found locally, look them up in the staff directory
        $person = $staffDirectory->find($id);

        if ($person) {
            return StaffMember::updateOrCreate(
                ['directory_id' => $person['id']],
                [
                    'display_name' => $person['displayName'],
                    'email' => $person['mail'],
                ]
            );
        }

        return null;
    }


}
