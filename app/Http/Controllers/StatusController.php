<?php

namespace App\Http\Controllers;

use App\Models\Status;
use App\Http\Controllers\Controller;

class StatusController extends Controller
{

    public function list()
    {
        return Status::get();
    }
}
