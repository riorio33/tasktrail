<?php

return [

    /*
    | The group whose projects appear on the dashboard. Projects owned by other
    | groups are listed too once this group has opened them.
    */
    'home_group' => env('TASKTRAIL_HOME_GROUP', \App\Services\Demo\DemoOrganisation::HOME_GROUP),

];
