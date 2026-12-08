<?php

namespace App\Features\Students\Data;

use Spatie\LaravelData\Attributes\MapOutputName;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Mappers\SnakeCaseMapper;

#[MapOutputName(SnakeCaseMapper::class)]
class CsvPreviewRowData extends Data
{
    /**
     * @param  array<int, string>  $errors
     */
    public function __construct(
        public int $rowNumber,
        public string $lrn,
        public string $firstName,
        public ?string $middleName,
        public string $lastName,
        public ?string $suffix,
        public string $birthday,
        public ?string $email,
        public string $status,
        public array $errors,
    ) {}
}
