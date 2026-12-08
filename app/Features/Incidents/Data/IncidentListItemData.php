<?php

namespace App\Features\Incidents\Data;

use App\Enums\IncidentCategory;
use App\Enums\IncidentSeverity;
use App\Enums\IncidentStatus;
use App\Models\Incident;
use Carbon\CarbonInterface;
use Spatie\LaravelData\Attributes\MapOutputName;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Mappers\SnakeCaseMapper;

#[MapOutputName(SnakeCaseMapper::class)]
class IncidentListItemData extends Data
{
    public function __construct(
        public int $id,
        public string $referenceCode,
        public IncidentCategory $category,
        public string $categoryLabel,
        public IncidentSeverity $severity,
        public string $severityLabel,
        public IncidentStatus $status,
        public string $statusLabel,
        public bool $isAnonymous,
        public bool $isUnread,
        public string $reporterDisplayName,
        public ?string $reporterLrn,
        public ?string $occurredAt,
        public string $location,
        public int $evidencesCount,
        public ?string $createdAt,
    ) {}

    public static function fromModel(Incident $incident): self
    {
        $incident->loadMissing('reporter');

        $category = $incident->category instanceof IncidentCategory
            ? $incident->category
            : IncidentCategory::from((string) $incident->category);

        $status = $incident->status instanceof IncidentStatus
            ? $incident->status
            : IncidentStatus::from((string) $incident->status);

        $occurredAt = $incident->occurred_at instanceof CarbonInterface
            ? $incident->occurred_at->toISOString()
            : $incident->occurred_at;

        $createdAt = $incident->created_at instanceof CarbonInterface
            ? $incident->created_at->toISOString()
            : $incident->created_at;

        $reporterDisplayName = $incident->is_anonymous
            ? 'Anonymous Student'
            : ($incident->reporter->name ?? 'Unknown Student');

        $reporterLrn = $incident->is_anonymous
            ? null
            : ($incident->reporter->lrn ?? null);

        $severity = $category->severity();

        return new self(
            id: $incident->id,
            referenceCode: $incident->reference_code,
            category: $category,
            categoryLabel: $category->label(),
            severity: $severity,
            severityLabel: $severity->label(),
            status: $status,
            statusLabel: $status->label(),
            isAnonymous: (bool) $incident->is_anonymous,
            isUnread: $incident->viewed_at === null,
            reporterDisplayName: $reporterDisplayName,
            reporterLrn: $reporterLrn,
            occurredAt: $occurredAt,
            location: $incident->location,
            evidencesCount: (int) ($incident->evidences_count ?? $incident->evidences()->count()),
            createdAt: $createdAt,
        );
    }
}
