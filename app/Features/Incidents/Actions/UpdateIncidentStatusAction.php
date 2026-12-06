<?php

namespace App\Features\Incidents\Actions;

use App\Enums\IncidentStatus;
use App\Models\Incident;
use App\Models\User;
use App\Support\AuthAudit;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class UpdateIncidentStatusAction
{
    public function execute(
        Incident $incident,
        IncidentStatus $nextStatus,
        User $actor,
        ?string $remarks = null,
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

        DB::transaction(function () use ($incident, $currentStatus, $nextStatus, $actor, $cleanRemarks): void {
            $updates = [
                'status' => $nextStatus,
                'assigned_to' => $incident->assigned_to ?? $actor->id,
            ];

            if ($incident->reviewed_at === null && $nextStatus !== IncidentStatus::Submitted) {
                $updates['reviewed_at'] = now();
            }

            if (in_array($nextStatus, [IncidentStatus::Resolved, IncidentStatus::Dismissed], true)) {
                $updates['resolved_at'] = now();
            } elseif ($nextStatus === IncidentStatus::UnderReview) {
                $updates['resolved_at'] = null;
            }

            $incident->forceFill($updates)->save();

            $incident->statusLogs()->create([
                'changed_by' => $actor->id,
                'from_status' => $currentStatus,
                'to_status' => $nextStatus,
                'remarks' => $cleanRemarks,
                'created_at' => now(),
            ]);
        });

        AuthAudit::record('incident_status_updated', [
            'actor' => $actor,
            'login_identifier' => "{$incident->reference_code}:{$currentStatus->value}->{$nextStatus->value}",
            'success' => true,
        ]);

        return $incident->refresh()->load(['evidences', 'statusLogs.actor', 'notes.author']);
    }
}
