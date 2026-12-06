<?php

namespace App\Features\Students\Actions;

use App\Actions\Shared\RevokeOtherUserSessions;
use App\Features\Students\Services\StudentDefaultPasswordService;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\AuthAudit;
use Illuminate\Support\Str;

class ResetStudentPasswordAction
{
    public function __construct(
        private readonly StudentDefaultPasswordService $passwordService,
        private readonly RevokeOtherUserSessions $revokeOtherUserSessions,
    ) {}

    public function execute(StudentProfile $student, User $actor): void
    {
        $student->loadMissing('user');
        $user = $student->user;

        $defaultPassword = $this->passwordService->generate($student->last_name, $student->birthday);

        $user->forceFill([
            'password' => $defaultPassword,
            'must_change_password' => true,
            'password_changed_at' => null,
            'remember_token' => Str::random(60),
        ])->save();

        ($this->revokeOtherUserSessions)($user);

        AuthAudit::record('student_password_reset_to_default', [
            'actor' => $actor,
            'target' => $user,
            'login_identifier' => $student->lrn,
            'success' => true,
        ]);
    }
}
