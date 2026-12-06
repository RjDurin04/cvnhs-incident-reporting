<?php

namespace App\Features\Students\Actions;

use App\Features\Students\Data\CsvPreviewRowData;
use App\Models\User;
use App\Support\AuthAudit;
use Illuminate\Support\Facades\DB;

class CreateStudentsBulkAction
{
    public function __construct(
        private readonly CreateStudentAction $createStudent,
    ) {}

    /**
     * @param  array<int, CsvPreviewRowData>  $rows
     * @return array{created: int, skipped: int}
     */
    public function execute(array $rows, ?User $actor = null): array
    {
        $validRows = array_values(array_filter(
            $rows,
            fn (CsvPreviewRowData $row): bool => $row->status === 'valid',
        ));

        $skipped = count($rows) - count($validRows);
        $created = 0;

        foreach (array_chunk($validRows, 100) as $chunk) {
            DB::transaction(function () use ($chunk, $actor, &$created): void {
                foreach ($chunk as $row) {
                    $this->createStudent->execute([
                        'lrn' => $row->lrn,
                        'first_name' => $row->firstName,
                        'middle_name' => $row->middleName,
                        'last_name' => $row->lastName,
                        'suffix' => $row->suffix,
                        'birthday' => $row->birthday,
                    ], $actor, recordAudit: false);

                    $created++;
                }
            });
        }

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
