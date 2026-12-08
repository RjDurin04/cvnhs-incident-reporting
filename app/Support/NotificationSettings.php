<?php

namespace App\Support;

use App\Mail\NewIncidentReportedMail;
use App\Models\AppSetting;
use App\Models\Incident;
use App\Models\IncidentNotificationRecipient;
use App\Models\User;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Throwable;

class NotificationSettings
{
    public const string INCIDENT_EMAIL_ENABLED_KEY = 'incident_email_notifications_enabled';

    public const int MAX_RECIPIENTS = 25;

    /**
     * Incident email notifications default to OFF (false).
     */
    public static function isIncidentEmailEnabled(): bool
    {
        $setting = AppSetting::query()->find(self::INCIDENT_EMAIL_ENABLED_KEY);

        if ($setting === null) {
            return false;
        }

        return $setting->value === '1';
    }

    public static function hasRequiredRecipients(): bool
    {
        return IncidentNotificationRecipient::query()
            ->where('type', IncidentNotificationRecipient::TYPE_TO)
            ->exists();
    }

    /**
     * @return array{to: array<int, string>, cc: array<int, string>, bcc: array<int, string>}
     */
    public static function groupedRecipients(): array
    {
        $recipients = IncidentNotificationRecipient::query()
            ->orderBy('id')
            ->get(['email', 'type']);

        return [
            'to' => $recipients
                ->where('type', IncidentNotificationRecipient::TYPE_TO)
                ->pluck('email')
                ->values()
                ->all(),
            'cc' => $recipients
                ->where('type', IncidentNotificationRecipient::TYPE_CC)
                ->pluck('email')
                ->values()
                ->all(),
            'bcc' => $recipients
                ->where('type', IncidentNotificationRecipient::TYPE_BCC)
                ->pluck('email')
                ->values()
                ->all(),
        ];
    }

    public static function setIncidentEmailEnabled(bool $enabled, User $actor): void
    {
        AppSetting::query()->updateOrCreate(
            ['key' => self::INCIDENT_EMAIL_ENABLED_KEY],
            [
                'value' => $enabled ? '1' : '0',
                'updated_by' => $actor->getKey(),
            ],
        );

        AuthAudit::record('incident_email_notifications_updated', [
            'actor' => $actor,
            'login_identifier' => $enabled ? 'enabled' : 'disabled',
            'success' => true,
        ]);
    }

    /**
     * Queue a notification email for a filed incident to configured TO/CC/BCC recipients.
     * Returns true if queued, false if skipped or failed (never throws to callers).
     */
    public static function dispatchNewIncidentEmail(Incident $incident): bool
    {
        $grouped = self::groupedRecipients();

        if ($grouped['to'] === []) {
            return false;
        }

        try {
            $pendingMail = Mail::to($grouped['to']);

            if ($grouped['cc'] !== []) {
                $pendingMail->cc($grouped['cc']);
            }

            if ($grouped['bcc'] !== []) {
                $pendingMail->bcc($grouped['bcc']);
            }

            $pendingMail->queue(new NewIncidentReportedMail($incident));

            return true;
        } catch (Throwable $exception) {
            Log::error('Failed to queue new incident notification email.', [
                'incident_id' => $incident->id,
                'reference_code' => $incident->reference_code,
                'error' => $exception->getMessage(),
            ]);

            return false;
        }
    }
}
