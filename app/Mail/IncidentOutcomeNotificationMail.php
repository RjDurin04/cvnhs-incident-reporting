<?php

namespace App\Mail;

use App\Enums\IncidentCategory;
use App\Enums\IncidentStatus;
use App\Models\Incident;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class IncidentOutcomeNotificationMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public int $tries = 3;

    /**
     * @var array<int, int>
     */
    public array $backoff = [30, 120];

    public function __construct(
        public readonly Incident $incident,
        public readonly string $outcomeStatus,
        public readonly ?string $remarks = null,
    ) {
        $this->afterCommit();
    }

    public function envelope(): Envelope
    {
        $status = IncidentStatus::from($this->outcomeStatus);

        return new Envelope(
            subject: sprintf(
                'Update on Your Incident Report %s — %s',
                $this->incident->reference_code,
                $status->label(),
            ),
        );
    }

    public function content(): Content
    {
        $category = $this->incident->category instanceof IncidentCategory
            ? $this->incident->category
            : IncidentCategory::from((string) $this->incident->category);

        $status = IncidentStatus::from($this->outcomeStatus);

        return new Content(
            view: 'emails.incident-outcome',
            with: [
                'referenceCode' => $this->incident->reference_code,
                'categoryLabel' => $category->label(),
                'statusLabel' => $status->label(),
                'isResolved' => $status === IncidentStatus::Resolved,
                'isDismissed' => $status === IncidentStatus::Dismissed,
                'findings' => $status === IncidentStatus::Resolved ? $this->incident->findings : null,
                'dismissalReason' => $status === IncidentStatus::Dismissed ? $this->incident->dismissal_reason : null,
                'remarks' => $this->remarks,
                'reportUrl' => route('incidents.show', ['incident' => $this->incident->reference_code]),
            ],
        );
    }
}
