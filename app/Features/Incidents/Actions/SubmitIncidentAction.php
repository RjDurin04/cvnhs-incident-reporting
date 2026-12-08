<?php

namespace App\Features\Incidents\Actions;

use App\Enums\IncidentCategory;
use App\Enums\IncidentStatus;
use App\Features\Incidents\Services\EvidenceStorageService;
use App\Models\Incident;
use App\Models\IncidentEvidence;
use App\Models\User;
use App\Support\NotificationSettings;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Throwable;

class SubmitIncidentAction
{
    public function __construct(
        private readonly EvidenceStorageService $evidenceStorage,
    ) {}

    /**
     * @param  array{
     *     category: string,
     *     is_anonymous?: bool,
     *     occurred_at: string,
     *     location: string,
     *     description: string
     * }  $attributes
     * @param  array<int, UploadedFile>  $evidences
     */
    public function execute(User $reporter, array $attributes, array $evidences = []): Incident
    {
        /** @var array<int, IncidentEvidence> $storedEvidences */
        $storedEvidences = [];

        try {
            $incident = DB::transaction(function () use ($reporter, $attributes, $evidences, &$storedEvidences): Incident {
                $incident = Incident::query()->create([
                    'reference_code' => $this->generateUniqueReferenceCode(),
                    'reporter_id' => $reporter->id,
                    'is_anonymous' => (bool) ($attributes['is_anonymous'] ?? false),
                    'category' => IncidentCategory::from($attributes['category']),
                    'status' => IncidentStatus::Submitted,
                    'occurred_at' => $attributes['occurred_at'],
                    'location' => trim($attributes['location']),
                    'description' => trim($attributes['description']),
                ]);

                $incident->statusLogs()->create([
                    'changed_by' => $reporter->id,
                    'from_status' => null,
                    'to_status' => IncidentStatus::Submitted,
                    'remarks' => $incident->is_anonymous
                        ? 'Filed anonymously by student.'
                        : 'Filed by student.',
                    'created_at' => now(),
                ]);

                foreach ($evidences as $file) {
                    $storedEvidences[] = $this->evidenceStorage->storeForIncident($incident, $file);
                }

                return $incident;
            });

            if (NotificationSettings::isIncidentEmailEnabled()) {
                NotificationSettings::dispatchNewIncidentEmail($incident);
            }

            return $incident->load(['evidences', 'statusLogs']);
        } catch (Throwable $exception) {
            foreach ($storedEvidences as $stored) {
                $this->evidenceStorage->deleteStoredFile($stored);
            }

            throw $exception;
        }
    }

    private function generateUniqueReferenceCode(): string
    {
        $timestamp = now()->format('YmdHi');

        for ($attempt = 0; $attempt < 10; $attempt++) {
            $suffix = strtoupper(Str::random(6));
            $code = "INCIDENT-{$timestamp}-{$suffix}";

            if (! Incident::query()->where('reference_code', $code)->exists()) {
                return $code;
            }
        }

        return 'INCIDENT-'.$timestamp.'-'.strtoupper(Str::random(10));
    }
}
