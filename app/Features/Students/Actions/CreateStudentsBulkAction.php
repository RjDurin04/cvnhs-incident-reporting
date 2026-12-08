<?php

namespace App\Features\Students\Actions;

use App\Enums\UserStatus;
use App\Features\Students\Data\CsvPreviewRowData;
use App\Features\Students\Services\StudentDefaultPasswordService;
use App\Features\Students\Services\StudentNameNormalizer;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\AuthAudit;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class CreateStudentsBulkAction
{
    public const SYNC_IMPORT_LIMIT = 50;

    public function __construct(
        private readonly StudentDefaultPasswordService $passwordService,
        private readonly StudentNameNormalizer $nameNormalizer,
    ) {}

    /**
     * @param  array<int, CsvPreviewRowData>  $rows
     * @return array{created: int, skipped: int}
     */
    public function execute(array $rows, ?User $actor = null, int $preSkippedCount = 0): array
    {
        $validRows = array_values(array_filter(
            $rows,
            fn (CsvPreviewRowData $row): bool => $row->status === 'valid',
        ));

        $skipped = $preSkippedCount + (count($rows) - count($validRows));
        $created = 0;

        $studentRole = Role::findOrCreate('student', 'web');

        foreach (array_chunk($validRows, 100) as $chunk) {
            $chunkLrns = array_map(fn (CsvPreviewRowData $row): string => $row->lrn, $chunk);

            // Idempotency guard for retries or concurrent imports
            $existingUserLrns = User::query()
                ->whereIn('lrn', $chunkLrns)
                ->pluck('lrn')
                ->flip()
                ->all();

            $existingProfileLrns = StudentProfile::query()
                ->whereIn('lrn', $chunkLrns)
                ->pluck('lrn')
                ->flip()
                ->all();

            $chunkEmails = array_values(array_filter(array_map(
                fn (CsvPreviewRowData $row): ?string => $row->email !== null ? strtolower(trim($row->email)) : null,
                $chunk,
            )));

            $existingUserEmails = $chunkEmails !== []
                ? User::query()
                    ->whereIn('email', $chunkEmails)
                    ->pluck('email')
                    ->map(fn (string $email): string => strtolower($email))
                    ->flip()
                    ->all()
                : [];

            $now = now();

            DB::transaction(function () use (
                $chunk,
                $existingUserLrns,
                $existingProfileLrns,
                $existingUserEmails,
                $studentRole,
                $actor,
                $now,
                &$created,
                &$skipped,
            ): void {
                $rolePivotRows = [];
                $profileRows = [];

                foreach ($chunk as $row) {
                    $normalizedEmail = $row->email !== null && trim($row->email) !== ''
                        ? strtolower(trim($row->email))
                        : null;

                    if (
                        isset($existingUserLrns[$row->lrn])
                        || isset($existingProfileLrns[$row->lrn])
                        || ($normalizedEmail !== null && isset($existingUserEmails[$normalizedEmail]))
                    ) {
                        $skipped++;

                        continue;
                    }

                    $firstName = $this->nameNormalizer->normalizeRequiredName($row->firstName);
                    $middleName = $this->nameNormalizer->normalizeName($row->middleName);
                    $lastName = $this->nameNormalizer->normalizeRequiredName($row->lastName);
                    $suffix = $this->nameNormalizer->normalizeSuffix($row->suffix);

                    $displayName = trim(collect([
                        $firstName,
                        $middleName,
                        $lastName,
                        $suffix,
                    ])->filter()->implode(' '));

                    $defaultPassword = $this->passwordService->generate($lastName, $row->birthday);

                    $user = User::query()->create([
                        'name' => $displayName,
                        'email' => $normalizedEmail,
                        'lrn' => $row->lrn,
                        'password' => $defaultPassword,
                        'must_change_password' => true,
                        'email_verified_at' => $now,
                        'status' => UserStatus::Active,
                        'remember_token' => Str::random(60),
                    ]);

                    $rolePivotRows[] = [
                        'role_id' => $studentRole->getKey(),
                        'model_type' => User::class,
                        'model_id' => $user->getKey(),
                    ];

                    $profileRows[] = [
                        'user_id' => $user->getKey(),
                        'lrn' => $row->lrn,
                        'first_name' => $firstName,
                        'middle_name' => $middleName,
                        'last_name' => $lastName,
                        'suffix' => $suffix,
                        'birthday' => $row->birthday,
                        'created_by' => $actor?->getKey(),
                        'created_at' => $now,
                        'updated_at' => $now,
                    ];

                    $created++;
                }

                if ($rolePivotRows !== []) {
                    DB::table(config('permission.table_names.model_has_roles', 'model_has_roles'))
                        ->insert($rolePivotRows);
                }

                if ($profileRows !== []) {
                    StudentProfile::query()->insert($profileRows);
                }
            });
        }

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        AuthAudit::record('student_bulk_import_completed', [
            'actor' => $actor,
            'login_identifier' => sprintf('created:%d,skipped:%d', $created, $skipped),
            'success' => true,
        ]);

        return [
            'created' => $created,
            'skipped' => $skipped,
        ];
    }
}
