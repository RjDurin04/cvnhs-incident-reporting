<?php

namespace App\Features\Students\Actions;

use App\Features\Students\Services\StudentNameNormalizer;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\AuthAudit;
use Illuminate\Support\Facades\DB;

class UpdateStudentAction
{
    public function __construct(
        private readonly StudentNameNormalizer $nameNormalizer,
    ) {}

    /**
     * @param  array{
     *     first_name: string,
     *     middle_name?: ?string,
     *     last_name: string,
     *     suffix?: ?string,
     *     email: string,
     *     birthday: string
     * }  $attributes
     */
    public function execute(StudentProfile $student, array $attributes, User $actor): StudentProfile
    {
        $student->loadMissing('user');

        $firstName = $this->nameNormalizer->normalizeRequiredName($attributes['first_name']);
        $middleName = $this->nameNormalizer->normalizeName($attributes['middle_name'] ?? null);
        $lastName = $this->nameNormalizer->normalizeRequiredName($attributes['last_name']);
        $suffix = $this->nameNormalizer->normalizeSuffix($attributes['suffix'] ?? null);
        $email = strtolower(trim($attributes['email']));
        $birthday = trim($attributes['birthday']);

        $displayName = trim(collect([$firstName, $middleName, $lastName, $suffix])->filter()->implode(' '));

        DB::transaction(function () use (
            $student,
            $firstName,
            $middleName,
            $lastName,
            $suffix,
            $birthday,
            $displayName,
            $email,
        ): void {
            $student->forceFill([
                'first_name' => $firstName,
                'middle_name' => $middleName,
                'last_name' => $lastName,
                'suffix' => $suffix,
                'birthday' => $birthday,
            ])->save();

            if ($student->user !== null) {
                $student->user->forceFill([
                    'name' => $displayName,
                    'email' => $email,
                ])->save();
            }
        });

        AuthAudit::record('student_account_updated', [
            'actor' => $actor,
            'target' => $student->user,
            'login_identifier' => $student->lrn,
            'success' => true,
        ]);

        return $student->refresh()->load('user');
    }
}
