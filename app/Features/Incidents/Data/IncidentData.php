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
class IncidentData extends Data
{
    /**
     * @param  array<int, IncidentEvidenceData>  $evidences
     * @param  array<int, IncidentEvidenceData>  $investigationDocuments
     * @param  array<int, IncidentStatusLogData>  $statusLogs
     * @param  array<int, IncidentNoteData>  $notes
     * @param  array<int, array{value: string, label: string}>  $allowedTransitions
     */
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
        public string $reporterDisplayName,
        public ?string $reporterLrn,
        public ?string $reporterEmail,
        public ?string $occurredAt,
        public string $location,
        public string $description,
        public ?string $findings,
        public ?string $dismissalReason,
        public ?string $reviewedAt,
        public ?string $resolvedAt,
        public ?string $createdAt,
        public array $evidences,
        public array $investigationDocuments,
        public array $statusLogs,
        public array $notes,
        public array $allowedTransitions,
    ) {}

    public static function fromModel(Incident $incident, bool $isAdminContext = false): self
    {
        $relations = ['evidences', 'statusLogs.actor'];
        if (! $incident->is_anonymous) {
            $relations[] = 'reporter';
        }
        if ($isAdminContext) {
            $relations[] = 'notes.author';
        }

        $incident->loadMissing($relations);

        $category = $incident->category instanceof IncidentCategory
            ? $incident->category
            : IncidentCategory::from((string) $incident->category);

        $status = $incident->status instanceof IncidentStatus
            ? $incident->status
            : IncidentStatus::from((string) $incident->status);

        $reporterDisplayName = $incident->is_anonymous
            ? 'Anonymous Student'
            : ($incident->reporter->name ?? 'Unknown Student');

        $reporterLrn = $incident->is_anonymous
            ? null
            : ($incident->reporter->lrn ?? null);

        $reporterEmail = $incident->is_anonymous
            ? null
            : ($incident->reporter->email ?? null);

        $evidences = $incident->evidences
            ->filter(fn ($evidence): bool => ! (bool) $evidence->is_admin_only)
            ->map(fn ($evidence): IncidentEvidenceData => IncidentEvidenceData::fromModel($evidence, $incident, $isAdminContext))
            ->values()
            ->all();

        $investigationDocuments = $isAdminContext
            ? $incident->evidences
                ->filter(fn ($evidence): bool => (bool) $evidence->is_admin_only)
                ->map(fn ($evidence): IncidentEvidenceData => IncidentEvidenceData::fromModel($evidence, $incident, true))
                ->values()
                ->all()
            : [];

        $statusLogs = $incident->statusLogs
            ->map(fn ($log): IncidentStatusLogData => IncidentStatusLogData::fromModel($log, (bool) $incident->is_anonymous))
            ->values()
            ->all();

        $notes = $isAdminContext
            ? $incident->notes
                ->map(fn ($note): IncidentNoteData => IncidentNoteData::fromModel($note))
                ->values()
                ->all()
            : [];

        $allowedTransitions = $isAdminContext
            ? array_map(
                fn (IncidentStatus $next): array => ['value' => $next->value, 'label' => $next->label()],
                $status->allowedTransitions(),
            )
            : [];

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
            reporterDisplayName: $reporterDisplayName,
            reporterLrn: $reporterLrn,
            reporterEmail: $reporterEmail,
            occurredAt: self::iso($incident->occurred_at),
            location: $incident->location,
            description: $incident->description,
            findings: $incident->findings,
            dismissalReason: $incident->dismissal_reason,
            reviewedAt: self::iso($incident->reviewed_at),
            resolvedAt: self::iso($incident->resolved_at),
            createdAt: self::iso($incident->created_at),
            evidences: $evidences,
            investigationDocuments: $investigationDocuments,
            statusLogs: $statusLogs,
            notes: $notes,
            allowedTransitions: $allowedTransitions,
        );
    }

    private static function iso(CarbonInterface|string|null $value): ?string
    {
        return $value instanceof CarbonInterface ? $value->toISOString() : $value;
    }
}
