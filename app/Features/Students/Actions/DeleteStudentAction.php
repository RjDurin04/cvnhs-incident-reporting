<?php

namespace App\Features\Students\Actions;

use App\Actions\Shared\RevokeOtherUserSessions;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\AuthAudit;
use Illuminate\Support\Facades\DB;

class DeleteStudentAction
{
    public function __construct(
        private readonly RevokeOtherUserSessions $revokeOtherUserSessions,
    ) {}

    /**
     * @return array{full_name: string, lrn: string}
     */
    public function execute(StudentProfile $student, User $actor): array
    {
        $student->loadMissing('user');
        $user = $student->user;
        $lrn = $student->lrn;
        $fullName = $student->fullName();

        DB::transaction(function () use ($student, $user): void {
            if ($user !== null) {
                ($this->revokeOtherUserSessions)($user);
                $user->delete();
            } else {
                $student->delete();
            }
        });

        AuthAudit::record('student_account_deleted', [
            'actor' => $actor,
            'target' => $user,
            'login_identifier' => $lrn,
            'success' => true,
        ]);

        return [
            'full_name' => $fullName,
            'lrn' => $lrn,
        ];
    }
}
