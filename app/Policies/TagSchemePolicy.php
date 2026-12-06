<?php

namespace App\Policies;

use App\Models\Discipline;
use App\Models\StaffMember;

class TagSchemePolicy
{
    /**
     * Determine whether the user can create models.
     */
    public function create(StaffMember $staffMember, Discipline $discipline): bool
    {
        return $staffMember->adminDisciplines->contains($discipline);
    }
}
