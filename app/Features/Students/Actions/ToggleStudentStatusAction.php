<?php

namespace App\Features\Students\Actions;

use App\Actions\Shared\RevokeOtherUserSessions;
use App\Enums\UserStatus;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\AuthAudit;

class ToggleStudentStatusAction
{
    public function __construct(
        private readonly RevokeOtherUserSessions $revokeOtherUserSessions,
    ) {}

    public function execute(StudentProfile $student, User $actor): UserStatus
    {
        $student->loadMissing('user');
        $user = $student->user;

        $nextStatus = $user->isActive() ? UserStatus::Inactive : UserStatus::Active;

        $user->forceFill([
            'status' => $nextStatus,
        ])->save();

        if ($nextStatus !== UserStatus::Active) {
            ($this->revokeOtherUserSessions)($user);
        }

        AuthAudit::record(
            $nextStatus === UserStatus::Active ? 'student_account_activated' : 'student_account_deactivated',
            [
                'actor' => $actor,
                'target' => $user,
                'login_identifier' => $student->lrn,
                'success' => true,
            ],
        );

        return $nextStatus;
    }
}
