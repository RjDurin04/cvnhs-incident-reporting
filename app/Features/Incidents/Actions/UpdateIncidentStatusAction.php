<?php

namespace App\Features\Incidents\Actions;

use App\Enums\IncidentStatus;
use App\Features\Incidents\Services\EvidenceStorageService;
use App\Mail\IncidentOutcomeNotificationMail;
use App\Models\Incident;
use App\Models\IncidentEvidence;
use App\Models\User;
use App\Support\AuthAudit;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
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
        ?string $dismissalReason = null,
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
        $cleanDismissalReason = $dismissalReason !== null && trim($dismissalReason) !== '' ? trim($dismissalReason) : null;

        if ($nextStatus === IncidentStatus::Resolved && $cleanFindings === null) {
            throw ValidationException::withMessages([
                'findings' => 'Investigation findings are required before resolving a report.',
            ]);
        }

        if ($nextStatus === IncidentStatus::Dismissed && $cleanDismissalReason === null) {
            throw ValidationException::withMessages([
                'dismissal_reason' => 'A reason for dismissal is required before dismissing a report.',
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
                $cleanDismissalReason,
                $documents,
                &$storedDocuments,
            ): void {
                $updates = [
                    'status' => $nextStatus,
                    'assigned_to' => $incident->assigned_to ?? $actor->id,
                ];

                if ($incident->viewed_at === null) {
                    $updates['viewed_at'] = now();
                }

                if ($incident->reviewed_at === null && $nextStatus !== IncidentStatus::Submitted) {
                    $updates['reviewed_at'] = now();
                }

                if ($nextStatus === IncidentStatus::Resolved) {
                    $updates['resolved_at'] = now();
                    $updates['findings'] = $cleanFindings;
                } elseif ($nextStatus === IncidentStatus::Dismissed) {
                    $updates['resolved_at'] = now();
                    $updates['dismissal_reason'] = $cleanDismissalReason;
                } elseif ($nextStatus === IncidentStatus::UnderReview) {
                    $updates['resolved_at'] = null;
                    $updates['dismissal_reason'] = null;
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

        $refreshed = $incident->refresh()->load(['reporter', 'evidences', 'statusLogs.actor', 'notes.author']);

        if (
            in_array($nextStatus, [IncidentStatus::Resolved, IncidentStatus::Dismissed], true)
            && $refreshed->reporter?->email !== null
            && trim($refreshed->reporter->email) !== ''
        ) {
            try {
                Mail::to($refreshed->reporter->email)->queue(
                    new IncidentOutcomeNotificationMail($refreshed, $nextStatus->value, $cleanRemarks),
                );
            } catch (Throwable $exception) {
                Log::error('Failed to queue incident outcome notification email to reporter.', [
                    'incident_id' => $refreshed->id,
                    'reference_code' => $refreshed->reference_code,
                    'status' => $nextStatus->value,
                    'error' => $exception->getMessage(),
                ]);
            }
        }

        return $refreshed;
    }
}
