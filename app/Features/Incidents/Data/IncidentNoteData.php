<?php

namespace App\Features\Incidents\Data;

use App\Models\IncidentNote;
use Carbon\CarbonInterface;
use Spatie\LaravelData\Attributes\MapOutputName;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Mappers\SnakeCaseMapper;

#[MapOutputName(SnakeCaseMapper::class)]
class IncidentNoteData extends Data
{
    public function __construct(
        public int $id,
        public string $body,
        public string $authorName,
        public ?string $createdAt,
    ) {}

    public static function fromModel(IncidentNote $note): self
    {
        $note->loadMissing('author');

        $createdAt = $note->created_at instanceof CarbonInterface
            ? $note->created_at->toISOString()
            : $note->created_at;

        return new self(
            id: $note->id,
            body: $note->body,
            authorName: $note->author->name ?? 'Care Center Staff',
            createdAt: $createdAt,
        );
    }
}
