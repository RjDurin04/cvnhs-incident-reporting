<?php

namespace App\Features\Incidents\Services;

use App\Enums\IncidentCategory;
use App\Enums\IncidentStatus;
use App\Features\Incidents\Queries\AdminIncidentIndexQuery;
use App\Models\Incident;
use App\Models\User;
use App\Support\AuthAudit;
use Carbon\CarbonInterface;
use Symfony\Component\HttpFoundation\StreamedResponse;

class IncidentCsvExporter
{
    public function __construct(
        private readonly AdminIncidentIndexQuery $query,
    ) {}

    /**
     * @param  array<string, mixed>  $filters
     */
    public function stream(array $filters, User $actor): StreamedResponse
    {
        $filename = 'cvnhs-incident-reports-'.now()->format('Y-m-d-His').'.csv';

        AuthAudit::record('incidents_exported', [
            'actor' => $actor,
            'login_identifier' => $filename,
            'success' => true,
        ]);

        return response()->streamDownload(function () use ($filters): void {
            $handle = fopen('php://output', 'w');

            if ($handle === false) {
                return;
            }

            // UTF-8 BOM for Microsoft Excel compatibility
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Reference Code',
                'Submitted At',
                'Occurred At',
                'Category',
                'Status',
                'Location',
                'Anonymous',
                'Reporter Name',
                'Reporter LRN',
                'Evidence Files',
                'Description',
            ]);

            $this->query->buildQuery($filters)->chunk(200, function ($incidents) use ($handle): void {
                /** @var Incident $incident */
                foreach ($incidents as $incident) {
                    $category = $incident->category instanceof IncidentCategory
                        ? $incident->category->label()
                        : (string) $incident->category;

                    $status = $incident->status instanceof IncidentStatus
                        ? $incident->status->label()
                        : (string) $incident->status;

                    $reporterName = $incident->is_anonymous
                        ? 'Anonymous Student'
                        : ($incident->reporter->name ?? 'Unknown Student');

                    $reporterLrn = $incident->is_anonymous
                        ? ''
                        : ($incident->reporter->lrn ?? '');

                    $submittedAt = $incident->created_at instanceof CarbonInterface
                        ? $incident->created_at->format('Y-m-d H:i')
                        : (string) ($incident->created_at ?? '');

                    $occurredAt = $incident->occurred_at instanceof CarbonInterface
                        ? $incident->occurred_at->format('Y-m-d H:i')
                        : (string) $incident->occurred_at;

                    fputcsv($handle, [
                        $this->safeCsvCell($incident->reference_code),
                        $this->safeCsvCell($submittedAt),
                        $this->safeCsvCell($occurredAt),
                        $this->safeCsvCell($category),
                        $this->safeCsvCell($status),
                        $this->safeCsvCell($incident->location),
                        $incident->is_anonymous ? 'Yes' : 'No',
                        $this->safeCsvCell($reporterName),
                        $this->safeCsvCell($reporterLrn),
                        (string) ($incident->evidences_count ?? 0),
                        $this->safeCsvCell($incident->description),
                    ]);
                }
            });

            fclose($handle);
        }, $filename, [
            'Content-Type' => 'text/csv; charset=UTF-8',
            'Cache-Control' => 'private, no-store, max-age=0',
            'X-Content-Type-Options' => 'nosniff',
        ]);
    }

    private function safeCsvCell(string $value): string
    {
        $trimmed = ltrim($value);

        if ($trimmed !== '' && in_array($trimmed[0], ['=', '+', '-', '@', "\t", "\r"], true)) {
            return "'".$value;
        }

        return $value;
    }
}
