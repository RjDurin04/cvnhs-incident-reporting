<?php

namespace App\Policies;

use App\Enums\Permission;
use App\Models\Incident;
use App\Models\User;
use App\Support\SecuritySettings;

class IncidentPolicy
{
    public function viewAny(User $user): bool
    {
        return $user->can(Permission::ManageIncidents->value);
    }

    public function view(User $user, Incident $incident): bool
    {
        if ($user->can(Permission::ManageIncidents->value)) {
            return true;
        }

        return $incident->reporter_id !== null
            && $incident->reporter_id === $user->id
            && $user->can(Permission::ViewOwnIncidents->value);
    }

    public function create(User $user): bool
    {
        return $user->can(Permission::SubmitIncidents->value);
    }

    public function updateStatus(User $user, Incident $incident): bool
    {
        return $user->can(Permission::ManageIncidents->value);
    }

    public function addNote(User $user, Incident $incident): bool
    {
        return $user->can(Permission::ManageIncidents->value);
    }

    public function export(User $user): bool
    {
        return $user->can(Permission::ExportIncidents->value);
    }

    public function print(User $user, Incident $incident): bool
    {
        return $user->can(Permission::ManageIncidents->value);
    }

    public function viewEvidence(User $user, Incident $incident): bool
    {
        return $this->view($user, $incident);
    }

    public function delete(User $user, Incident $incident): bool
    {
        return $user->can(Permission::ManageIncidents->value)
            && SecuritySettings::canDeleteRecords();
    }
}
