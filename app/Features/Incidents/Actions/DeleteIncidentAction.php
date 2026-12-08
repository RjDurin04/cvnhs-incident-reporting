<?php

namespace App\Features\Incidents\Actions;

use App\Models\Incident;
use App\Models\User;
use App\Support\AuthAudit;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

class DeleteIncidentAction
{
    /**
     * @return array{reference_code: string}
     */
    public function execute(Incident $incident, User $actor): array
    {
        $incident->loadMissing('evidences');

        $referenceCode = $incident->reference_code;
        $evidenceFiles = $incident->evidences
            ->map(fn ($evidence): array => [
                'disk' => $evidence->disk,
                'path' => $evidence->path,
            ])
            ->all();

        DB::transaction(function () use ($incident): void {
            $incident->delete();
        });

        foreach ($evidenceFiles as $file) {
            Storage::disk($file['disk'])->delete($file['path']);
        }

        AuthAudit::record('incident_report_deleted', [
            'actor' => $actor,
            'login_identifier' => $referenceCode,
            'success' => true,
        ]);

        return [
            'reference_code' => $referenceCode,
        ];
    }
}
