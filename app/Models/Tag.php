<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use App\Models\TagOption;

class Tag extends Model
{
    protected $casts = [
        'other_allowed' => 'boolean',
    ];

    public function tagOptions(): HasMany
    {
        return $this->hasMany(TagOption::class);
    }
}
