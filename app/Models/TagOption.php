<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TagOption extends Model
{
    protected $casts = [
        'default' => 'boolean'
    ];
}
