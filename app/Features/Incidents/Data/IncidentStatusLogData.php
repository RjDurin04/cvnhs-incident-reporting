<?php

namespace App\Features\Incidents\Data;

use App\Enums\IncidentStatus;
use App\Models\IncidentStatusLog;
use Carbon\CarbonInterface;
use Spatie\LaravelData\Attributes\MapOutputName;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Mappers\SnakeCaseMapper;

#[MapOutputName(SnakeCaseMapper::class)]
class IncidentStatusLogData extends Data
{
    public function __construct(
        public int $id,
        public ?string $fromStatus,
        public ?string $fromStatusLabel,
        public string $toStatus,
        public string $toStatusLabel,
        public ?string $remarks,
        public string $actorName,
        public ?string $createdAt,
    ) {}

    public static function fromModel(IncidentStatusLog $log, bool $redactStudentActor = false): self
    {
        $log->loadMissing('actor');

        $fromStatus = $log->from_status instanceof IncidentStatus
            ? $log->from_status
            : ($log->from_status !== null ? IncidentStatus::tryFrom((string) $log->from_status) : null);

        $toStatus = $log->to_status instanceof IncidentStatus
            ? $log->to_status
            : IncidentStatus::from((string) $log->to_status);

        $createdAt = $log->created_at instanceof CarbonInterface
            ? $log->created_at->toISOString()
            : $log->created_at;

        $actorName = 'System';
        if ($log->actor !== null) {
            $actorName = $redactStudentActor && $fromStatus === null
                ? 'Anonymous Student'
                : $log->actor->name;
        }

        return new self(
            id: $log->id,
            fromStatus: $fromStatus?->value,
            fromStatusLabel: $fromStatus?->label(),
            toStatus: $toStatus->value,
            toStatusLabel: $toStatus->label(),
            remarks: $log->remarks,
            actorName: $actorName,
            createdAt: $createdAt,
        );
    }
}
