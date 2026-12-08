<?php

namespace App\Features\Students\Services;

use App\Features\Students\Data\CsvPreviewRowData;
use App\Models\StudentProfile;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\ValidationException;
use SplFileObject;
use Throwable;

class StudentCsvParser
{
    private const MAX_ROWS = 2000;

    public function __construct(
        private readonly StudentDefaultPasswordService $passwordService,
        private readonly StudentNameNormalizer $nameNormalizer,
    ) {}

    /**
     * @return array{
     *     rows: array<int, CsvPreviewRowData>,
     *     summary: array{total: int, valid: int, invalid: int, duplicates: int}
     * }
     */
    public function parse(UploadedFile $file): array
    {
        $realPath = $file->getRealPath();

        if ($realPath === false) {
            throw ValidationException::withMessages([
                'csv_file' => 'The uploaded CSV file could not be read.',
            ]);
        }

        $csv = new SplFileObject($realPath, 'r');
        $csv->setFlags(SplFileObject::READ_CSV | SplFileObject::SKIP_EMPTY);

        $headerMap = null;
        $rawRows = [];
        $rowNumber = 0;

        while (! $csv->eof()) {
            $line = $csv->fgetcsv();

            if (! is_array($line) || $line === [null]) {
                continue;
            }

            $rowNumber++;

            if ($headerMap === null) {
                $headerMap = $this->resolveHeaderMap($line);

                continue;
            }

            if (count($rawRows) >= self::MAX_ROWS) {
                throw ValidationException::withMessages([
                    'csv_file' => sprintf('CSV import is limited to %d students per upload.', self::MAX_ROWS),
                ]);
            }

            $rawEmail = $this->nullableTrim($line[$headerMap['email']] ?? null);
            $normalizedEmail = $rawEmail !== null ? strtolower($rawEmail) : null;

            $rawRows[] = [
                'row_number' => $rowNumber,
                'lrn' => $this->passwordService->normalizeLrn((string) ($line[$headerMap['lrn']] ?? '')),
                'first_name' => $this->nameNormalizer->normalizeRequiredName((string) ($line[$headerMap['first_name']] ?? '')),
                'middle_name' => $this->nameNormalizer->normalizeName($this->nullableTrim($line[$headerMap['middle_name']] ?? null)),
                'last_name' => $this->nameNormalizer->normalizeRequiredName((string) ($line[$headerMap['last_name']] ?? '')),
                'suffix' => $this->nameNormalizer->normalizeSuffix($this->nullableTrim($line[$headerMap['suffix']] ?? null)),
                'birthday' => trim((string) ($line[$headerMap['birthday']] ?? '')),
                'email' => $normalizedEmail,
            ];
        }

        if ($headerMap === null) {
            throw ValidationException::withMessages([
                'csv_file' => 'The CSV file is empty or missing headers.',
            ]);
        }

        $candidateLrns = collect($rawRows)
            ->pluck('lrn')
            ->filter(fn (string $lrn): bool => $lrn !== '')
            ->unique()
            ->values()
            ->all();

        $existingUserLrns = User::query()
            ->whereIn('lrn', $candidateLrns)
            ->pluck('lrn')
            ->flip()
            ->all();

        $existingProfileLrns = StudentProfile::query()
            ->whereIn('lrn', $candidateLrns)
            ->pluck('lrn')
            ->flip()
            ->all();

        $candidateEmails = collect($rawRows)
            ->pluck('email')
            ->filter(fn (?string $email): bool => $email !== null && $email !== '')
            ->unique()
            ->values()
            ->all();

        $existingUserEmails = $candidateEmails !== []
            ? User::query()
                ->whereIn('email', $candidateEmails)
                ->pluck('email')
                ->map(fn (string $email): string => strtolower($email))
                ->flip()
                ->all()
            : [];

        $seenInCsv = [];
        $seenEmailsInCsv = [];
        $parsedRows = [];
        $validCount = 0;
        $invalidCount = 0;
        $duplicateCount = 0;

        foreach ($rawRows as $row) {
            $errors = [];
            $status = 'valid';

            if (! preg_match('/^\d{12}$/', $row['lrn'])) {
                $errors[] = 'LRN must be exactly 12 numeric digits.';
            }

            if ($row['first_name'] === '' || mb_strlen($row['first_name']) > 100) {
                $errors[] = 'Firstname is required (max 100 characters).';
            }

            if ($row['middle_name'] !== null && mb_strlen($row['middle_name']) > 100) {
                $errors[] = 'Middle name exceeds 100 characters.';
            }

            if ($row['last_name'] === '' || mb_strlen($row['last_name']) > 100) {
                $errors[] = 'Lastname is required (max 100 characters).';
            } elseif ($this->passwordService->generate($row['last_name'], '2000-01-01') === '_20000101') {
                $errors[] = 'Lastname must contain at least one letter or number.';
            }

            if ($row['suffix'] !== null && mb_strlen($row['suffix']) > 20) {
                $errors[] = 'Suffix exceeds 20 characters.';
            }

            if (! $this->isValidBirthday($row['birthday'])) {
                $errors[] = 'Birthday must use yyyy-mm-dd format and be a valid past date.';
            }

            if ($row['email'] !== null) {
                if (mb_strlen($row['email']) > 255 || filter_var($row['email'], FILTER_VALIDATE_EMAIL) === false) {
                    $errors[] = 'Email address is invalid.';
                }
            }

            if ($row['lrn'] !== '' && isset($seenInCsv[$row['lrn']])) {
                $status = 'duplicate_csv';
                $errors[] = 'Duplicate LRN inside this CSV file.';
            } elseif ($row['lrn'] !== '' && (isset($existingUserLrns[$row['lrn']]) || isset($existingProfileLrns[$row['lrn']]))) {
                $status = 'duplicate_db';
                $errors[] = 'A student account with this LRN already exists.';
            } elseif ($row['email'] !== null && isset($seenEmailsInCsv[$row['email']])) {
                $status = 'duplicate_csv';
                $errors[] = 'Duplicate email address inside this CSV file.';
            } elseif ($row['email'] !== null && isset($existingUserEmails[$row['email']])) {
                $status = 'duplicate_db';
                $errors[] = 'An account with this email address already exists.';
            } elseif ($errors !== []) {
                $status = 'invalid';
            }

            if ($row['lrn'] !== '') {
                $seenInCsv[$row['lrn']] = true;
            }

            if ($row['email'] !== null) {
                $seenEmailsInCsv[$row['email']] = true;
            }

            if ($status === 'valid') {
                $validCount++;
            } elseif (in_array($status, ['duplicate_csv', 'duplicate_db'], true)) {
                $duplicateCount++;
            } else {
                $invalidCount++;
            }

            $parsedRows[] = new CsvPreviewRowData(
                rowNumber: $row['row_number'],
                lrn: $row['lrn'],
                firstName: $row['first_name'],
                middleName: $row['middle_name'],
                lastName: $row['last_name'],
                suffix: $row['suffix'],
                birthday: $row['birthday'],
                email: $row['email'],
                status: $status,
                errors: $errors,
            );
        }

        return [
            'rows' => $parsedRows,
            'summary' => [
                'total' => count($parsedRows),
                'valid' => $validCount,
                'invalid' => $invalidCount,
                'duplicates' => $duplicateCount,
            ],
        ];
    }

    /**
     * @param  array<int, string|null>  $headers
     * @return array<string, int>
     */
    private function resolveHeaderMap(array $headers): array
    {
        $aliases = [
            'lrn' => 'lrn',
            'firstname' => 'first_name',
            'first_name' => 'first_name',
            'first name' => 'first_name',
            'middlename' => 'middle_name',
            'middle_name' => 'middle_name',
            'middle name' => 'middle_name',
            'lastname' => 'last_name',
            'last_name' => 'last_name',
            'last name' => 'last_name',
            'suffix' => 'suffix',
            'birthday' => 'birthday',
            'email' => 'email',
            'email address' => 'email',
            'email_address' => 'email',
        ];

        $map = [];

        foreach ($headers as $index => $header) {
            $clean = preg_replace('/^\xEF\xBB\xBF/', '', (string) $header) ?? '';
            $normalized = strtolower(trim(preg_replace('/\s+/', ' ', $clean) ?? ''));

            if (isset($aliases[$normalized])) {
                $map[$aliases[$normalized]] = $index;
            }
        }

        $required = ['lrn', 'first_name', 'last_name', 'birthday'];
        $missing = array_diff($required, array_keys($map));

        if ($missing !== []) {
            throw ValidationException::withMessages([
                'csv_file' => 'CSV headers must include: LRN, firstname, middle name, lastname, suffix, birthday.',
            ]);
        }

        $map['middle_name'] ??= -1;
        $map['suffix'] ??= -1;
        $map['email'] ??= -1;

        return $map;
    }

    private function nullableTrim(mixed $value): ?string
    {
        $trimmed = trim((string) $value);

        return $trimmed === '' ? null : $trimmed;
    }

    private function isValidBirthday(string $value): bool
    {
        if (! preg_match('/^\d{4}-\d{2}-\d{2}$/', $value)) {
            return false;
        }

        try {
            $date = CarbonImmutable::createFromFormat('!Y-m-d', $value);
        } catch (Throwable) {
            return false;
        }

        return $date->format('Y-m-d') === $value
            && $date->lessThan(CarbonImmutable::today())
            && $date->greaterThanOrEqualTo(CarbonImmutable::create(1980, 1, 1));
    }
}
