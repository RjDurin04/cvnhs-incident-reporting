<?php

namespace App\Features\Incidents\Data;

use App\Enums\EvidenceMediaType;
use App\Models\Incident;
use App\Models\IncidentEvidence;
use Spatie\LaravelData\Attributes\MapOutputName;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Mappers\SnakeCaseMapper;

#[MapOutputName(SnakeCaseMapper::class)]
class IncidentEvidenceData extends Data
{
    public function __construct(
        public int $id,
        public string $originalName,
        public string $mimeType,
        public EvidenceMediaType $mediaType,
        public string $mediaTypeLabel,
        public int $sizeBytes,
        public string $humanSize,
        public string $downloadUrl,
        public ?string $previewUrl,
    ) {}

    public static function fromModel(IncidentEvidence $evidence, Incident $incident, bool $isAdminContext): self
    {
        $mediaType = $evidence->media_type instanceof EvidenceMediaType
            ? $evidence->media_type
            : EvidenceMediaType::from((string) $evidence->media_type);

        $routeName = $isAdminContext ? 'admin.incidents.evidence.show' : 'incidents.evidence.show';

        $downloadUrl = route($routeName, [
            'incident' => $incident->reference_code,
            'evidence' => $evidence->id,
        ]);

        $isPreviewable = in_array($mediaType, [EvidenceMediaType::Image, EvidenceMediaType::Video], true)
            || in_array($evidence->mime_type, ['application/pdf', 'text/plain'], true);

        $previewUrl = $isPreviewable
            ? route($routeName, [
                'incident' => $incident->reference_code,
                'evidence' => $evidence->id,
                'inline' => 1,
            ])
            : null;

        return new self(
            id: $evidence->id,
            originalName: $evidence->original_name,
            mimeType: $evidence->mime_type,
            mediaType: $mediaType,
            mediaTypeLabel: $mediaType->label(),
            sizeBytes: $evidence->size_bytes,
            humanSize: self::formatBytes($evidence->size_bytes),
            downloadUrl: $downloadUrl,
            previewUrl: $previewUrl,
        );
    }

    private static function formatBytes(int $bytes): string
    {
        if ($bytes >= 1_048_576) {
            return number_format($bytes / 1_048_576, 2).' MB';
        }

        if ($bytes >= 1024) {
            return number_format($bytes / 1024, 1).' KB';
        }

        return $bytes.' B';
    }
}
