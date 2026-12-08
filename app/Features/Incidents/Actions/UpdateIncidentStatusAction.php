<?php

namespace App\Features\Incidents\Actions;

use App\Enums\IncidentStatus;
use App\Features\Incidents\Services\EvidenceStorageService;
use App\Models\Incident;
use App\Models\IncidentEvidence;
use App\Models\User;
use App\Support\AuthAudit;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Throwable;

class UpdateIncidentStatusAction
{
    public function __construct(
        private readonly EvidenceStorageService $evidenceStorage,
    ) {}

    /**
     * @param  array<int, UploadedFile>  $documents
     */
    public function execute(
        Incident $incident,
        IncidentStatus $nextStatus,
        User $actor,
        ?string $remarks = null,
        ?string $findings = null,
        array $documents = [],
    ): Incident {
        $currentStatus = $incident->status instanceof IncidentStatus
            ? $incident->status
            : IncidentStatus::from((string) $incident->status);

        if (! $currentStatus->canTransitionTo($nextStatus)) {
            throw ValidationException::withMessages([
                'status' => sprintf(
                    'Cannot transition report from %s to %s.',
                    $currentStatus->label(),
                    $nextStatus->label(),
                ),
            ]);
        }

        $cleanRemarks = $remarks !== null && trim($remarks) !== '' ? trim($remarks) : null;
        $cleanFindings = $findings !== null && trim($findings) !== '' ? trim($findings) : null;

        if ($nextStatus === IncidentStatus::Resolved && $cleanFindings === null) {
            throw ValidationException::withMessages([
                'findings' => 'Investigation findings are required before resolving a report.',
            ]);
        }

        /** @var array<int, IncidentEvidence> $storedDocuments */
        $storedDocuments = [];

        try {
            DB::transaction(function () use (
                $incident,
                $currentStatus,
                $nextStatus,
                $actor,
                $cleanRemarks,
                $cleanFindings,
                $documents,
                &$storedDocuments,
            ): void {
                $updates = [
                    'status' => $nextStatus,
                    'assigned_to' => $incident->assigned_to ?? $actor->id,
                ];

                if ($incident->reviewed_at === null && $nextStatus !== IncidentStatus::Submitted) {
                    $updates['reviewed_at'] = now();
                }

                if ($nextStatus === IncidentStatus::Resolved) {
                    $updates['resolved_at'] = now();
                    $updates['findings'] = $cleanFindings;
                } elseif ($nextStatus === IncidentStatus::Dismissed) {
                    $updates['resolved_at'] = now();
                } elseif ($nextStatus === IncidentStatus::UnderReview) {
                    $updates['resolved_at'] = null;
                }

                $incident->forceFill($updates)->save();

                if ($nextStatus === IncidentStatus::Resolved) {
                    foreach ($documents as $file) {
                        if ($file instanceof UploadedFile) {
                            $storedDocuments[] = $this->evidenceStorage->storeForIncident(
                                $incident,
                                $file,
                                isAdminOnly: true,
                                errorKey: 'documents',
                            );
                        }
                    }
                }

                $incident->statusLogs()->create([
                    'changed_by' => $actor->id,
                    'from_status' => $currentStatus,
                    'to_status' => $nextStatus,
                    'remarks' => $cleanRemarks,
                    'created_at' => now(),
                ]);
            });
        } catch (Throwable $exception) {
            foreach ($storedDocuments as $document) {
                $this->evidenceStorage->deleteStoredFile($document);
            }

            throw $exception;
        }

        AuthAudit::record('incident_status_updated', [
            'actor' => $actor,
            'login_identifier' => "{$incident->reference_code}:{$currentStatus->value}->{$nextStatus->value}",
            'success' => true,
        ]);

        return $incident->refresh()->load(['evidences', 'statusLogs.actor', 'notes.author']);
    }
}
