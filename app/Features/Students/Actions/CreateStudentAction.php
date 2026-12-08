<?php

namespace App\Features\Students\Actions;

use App\Enums\UserStatus;
use App\Features\Students\Services\StudentDefaultPasswordService;
use App\Features\Students\Services\StudentNameNormalizer;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\AuthAudit;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class CreateStudentAction
{
    public function __construct(
        private readonly StudentDefaultPasswordService $passwordService,
        private readonly StudentNameNormalizer $nameNormalizer,
    ) {}

    /**
     * @param  array{
     *     lrn: string,
     *     first_name: string,
     *     middle_name?: ?string,
     *     last_name: string,
     *     suffix?: ?string,
     *     email?: ?string,
     *     birthday: string
     * }  $attributes
     */
    public function execute(array $attributes, ?User $actor = null, bool $recordAudit = true): StudentProfile
    {
        $lrn = $this->passwordService->normalizeLrn($attributes['lrn']);
        $firstName = $this->nameNormalizer->normalizeRequiredName($attributes['first_name']);
        $middleName = $this->nameNormalizer->normalizeName($attributes['middle_name'] ?? null);
        $lastName = $this->nameNormalizer->normalizeRequiredName($attributes['last_name']);
        $suffix = $this->nameNormalizer->normalizeSuffix($attributes['suffix'] ?? null);
        $rawEmail = isset($attributes['email']) ? strtolower(trim((string) $attributes['email'])) : '';
        $email = $rawEmail === '' ? null : $rawEmail;
        $birthday = trim($attributes['birthday']);

        $displayName = trim(collect([$firstName, $middleName, $lastName, $suffix])->filter()->implode(' '));
        $defaultPassword = $this->passwordService->generate($lastName, $birthday);

        $profile = DB::transaction(function () use (
            $lrn,
            $firstName,
            $middleName,
            $lastName,
            $suffix,
            $email,
            $birthday,
            $displayName,
            $defaultPassword,
            $actor,
        ): StudentProfile {
            $user = User::query()->create([
                'name' => $displayName,
                'email' => $email,
                'lrn' => $lrn,
                'password' => $defaultPassword,
                'must_change_password' => true,
                'email_verified_at' => now(),
                'status' => UserStatus::Active,
                'remember_token' => Str::random(60),
            ]);

            $user->assignRole('student');

            return StudentProfile::query()->create([
                'user_id' => $user->id,
                'lrn' => $lrn,
                'first_name' => $firstName,
                'middle_name' => $middleName,
                'last_name' => $lastName,
                'suffix' => $suffix,
                'birthday' => $birthday,
                'created_by' => $actor?->id,
            ]);
        });

        if ($recordAudit) {
            AuthAudit::record('student_account_created', [
                'actor' => $actor,
                'target' => $profile->user,
                'login_identifier' => $lrn,
                'success' => true,
            ]);
        }

        return $profile->load('user');
    }
}
