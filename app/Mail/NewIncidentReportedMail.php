<?php

namespace App\Mail;

use App\Enums\IncidentCategory;
use App\Enums\IncidentSeverity;
use App\Models\Incident;
use Carbon\CarbonInterface;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class NewIncidentReportedMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public int $tries = 3;

    /**
     * @var array<int, int>
     */
    public array $backoff = [30, 120];

    public function __construct(
        public readonly Incident $incident,
    ) {
        $this->afterCommit();
    }

    public function envelope(): Envelope
    {
        $category = $this->resolveCategory();
        $severity = $category->severity();
        $prefix = $severity === IncidentSeverity::VeryHigh ? '[VERY HIGH PRIORITY] ' : '';

        return new Envelope(
            subject: sprintf(
                '%sNew Incident Report %s — %s',
                $prefix,
                $this->incident->reference_code,
                $category->label(),
            ),
        );
    }

    public function content(): Content
    {
        $this->incident->loadMissing('reporter');

        $category = $this->resolveCategory();
        $severity = $category->severity();
        $isAnonymous = (bool) $this->incident->is_anonymous;

        $reporterName = $isAnonymous
            ? 'Anonymous Student'
            : ($this->incident->reporter->name ?? 'Unknown Student');

        $reporterLrn = $isAnonymous ? null : ($this->incident->reporter->lrn ?? null);
        $reporterEmail = $isAnonymous ? null : ($this->incident->reporter->email ?? null);

        $occurredAt = $this->incident->occurred_at instanceof CarbonInterface
            ? $this->incident->occurred_at->format('F j, Y g:i A')
            : (string) $this->incident->occurred_at;

        return new Content(
            view: 'emails.new-incident-reported',
            with: [
                'referenceCode' => $this->incident->reference_code,
                'categoryLabel' => $category->label(),
                'severityValue' => $severity->value,
                'severityLabel' => $severity->label(),
                'isVeryHigh' => $severity === IncidentSeverity::VeryHigh,
                'isAnonymous' => $isAnonymous,
                'reporterName' => $reporterName,
                'reporterLrn' => $reporterLrn,
                'reporterEmail' => $reporterEmail,
                'location' => $this->incident->location,
                'occurredAt' => $occurredAt,
                'caseUrl' => route('admin.incidents.show', ['incident' => $this->incident->reference_code]),
            ],
        );
    }

    private function resolveCategory(): IncidentCategory
    {
        return $this->incident->category instanceof IncidentCategory
            ? $this->incident->category
            : IncidentCategory::from((string) $this->incident->category);
    }
}
