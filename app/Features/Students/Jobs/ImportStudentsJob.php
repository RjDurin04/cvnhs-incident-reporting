<?php

namespace App\Features\Students\Jobs;

use App\Features\Students\Actions\CreateStudentsBulkAction;
use App\Features\Students\Data\CsvPreviewRowData;
use App\Models\User;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class ImportStudentsJob implements ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $timeout = 300;

    /**
     * @param  array<int, array{
     *     row_number: int,
     *     lrn: string,
     *     first_name: string,
     *     middle_name: ?string,
     *     last_name: string,
     *     suffix: ?string,
     *     birthday: string,
     *     email?: ?string
     * }>  $validRows
     */
    public function __construct(
        public readonly array $validRows,
        public readonly ?int $actorId,
        public readonly int $preSkippedCount = 0,
    ) {}

    /**
     * @return array<int, int>
     */
    public function backoff(): array
    {
        return [10, 30, 60];
    }

    public function handle(CreateStudentsBulkAction $bulkCreate): void
    {
        $actor = $this->actorId !== null ? User::query()->find($this->actorId) : null;

        $rows = array_map(
            fn (array $row): CsvPreviewRowData => new CsvPreviewRowData(
                rowNumber: $row['row_number'],
                lrn: $row['lrn'],
                firstName: $row['first_name'],
                middleName: $row['middle_name'],
                lastName: $row['last_name'],
                suffix: $row['suffix'],
                birthday: $row['birthday'],
                email: $row['email'] ?? null,
                status: 'valid',
                errors: [],
            ),
            $this->validRows,
        );

        $bulkCreate->execute($rows, $actor, $this->preSkippedCount);
    }
}
