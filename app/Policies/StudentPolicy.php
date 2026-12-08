<?php

namespace App\Policies;

use App\Enums\Permission;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\SecuritySettings;

class StudentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(Permission::ManageStudents->value);
    }

    public function create(User $user): bool
    {
        return $user->can(Permission::ManageStudents->value);
    }

    public function update(User $user, StudentProfile $student): bool
    {
        return $user->can(Permission::ManageStudents->value);
    }

    public function resetPassword(User $user, StudentProfile $student): bool
    {
        return $user->can(Permission::ManageStudents->value);
    }

    public function delete(User $user, StudentProfile $student): bool
    {
        return $user->can(Permission::ManageStudents->value)
            && $student->user_id !== $user->id
            && SecuritySettings::canDeleteRecords();
    }
}
