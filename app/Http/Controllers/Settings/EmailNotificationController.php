<?php

namespace App\Http\Controllers\Settings;

use App\Http\Controllers\Controller;
use App\Models\IncidentNotificationRecipient;
use App\Support\AuthAudit;
use App\Support\NotificationSettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class EmailNotificationController extends Controller
{
    public function edit(): Response
    {
        $recipients = IncidentNotificationRecipient::query()
            ->orderByRaw("CASE type WHEN 'to' THEN 1 WHEN 'cc' THEN 2 ELSE 3 END")
            ->orderBy('email')
            ->get(['id', 'email', 'type', 'created_at'])
            ->map(fn (IncidentNotificationRecipient $recipient): array => [
                'id' => $recipient->id,
                'email' => $recipient->email,
                'type' => $recipient->type,
                'created_at' => $recipient->created_at?->toISOString(),
            ])
            ->values()
            ->all();

        return Inertia::render('settings/email-notifications', [
            'enabled' => NotificationSettings::isIncidentEmailEnabled(),
            'canEnable' => NotificationSettings::hasRequiredRecipients(),
            'recipients' => $recipients,
            'maxRecipients' => NotificationSettings::MAX_RECIPIENTS,
        ]);
    }

    public function toggle(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'enabled' => ['required', 'boolean'],
        ]);

        $enabled = (bool) $validated['enabled'];

        if ($enabled && ! NotificationSettings::hasRequiredRecipients()) {
            throw ValidationException::withMessages([
                'enabled' => 'Add at least one TO email recipient before turning on incident email notifications.',
            ]);
        }

        NotificationSettings::setIncidentEmailEnabled($enabled, $request->user());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $enabled
                ? 'Incident email notifications enabled.'
                : 'Incident email notifications disabled.',
        ]);

        return back();
    }

    public function storeRecipient(Request $request): RedirectResponse
    {
        if (IncidentNotificationRecipient::query()->count() >= NotificationSettings::MAX_RECIPIENTS) {
            throw ValidationException::withMessages([
                'email' => sprintf('You can configure up to %d email recipients.', NotificationSettings::MAX_RECIPIENTS),
            ]);
        }

        $request->merge([
            'email' => strtolower(trim((string) $request->input('email', ''))),
            'type' => strtolower(trim((string) $request->input('type', ''))),
        ]);

        $validated = $request->validate([
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('incident_notification_recipients', 'email'),
            ],
            'type' => ['required', 'string', Rule::in(IncidentNotificationRecipient::TYPES)],
        ]);

        $recipient = IncidentNotificationRecipient::query()->create([
            'email' => $validated['email'],
            'type' => $validated['type'],
            'created_by' => $request->user()->getKey(),
        ]);

        AuthAudit::record('incident_notification_recipient_added', [
            'actor' => $request->user(),
            'login_identifier' => "{$recipient->type}:{$recipient->email}",
            'success' => true,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => sprintf('Added %s (%s) to incident notifications.', $recipient->email, strtoupper($recipient->type)),
        ]);

        return back();
    }

    public function destroyRecipient(Request $request, IncidentNotificationRecipient $recipient): RedirectResponse
    {
        $email = $recipient->email;
        $type = $recipient->type;
        $recipient->delete();

        AuthAudit::record('incident_notification_recipient_removed', [
            'actor' => $request->user(),
            'login_identifier' => "{$type}:{$email}",
            'success' => true,
        ]);

        $autoDisabled = false;
        if (NotificationSettings::isIncidentEmailEnabled() && ! NotificationSettings::hasRequiredRecipients()) {
            NotificationSettings::setIncidentEmailEnabled(false, $request->user());
            $autoDisabled = true;
        }

        Inertia::flash('toast', [
            'type' => $autoDisabled ? 'warning' : 'success',
            'message' => $autoDisabled
                ? sprintf('Removed %s. Email notifications were automatically turned OFF because no TO recipients remain.', $email)
                : sprintf('Removed %s from incident notifications.', $email),
        ]);

        return back();
    }
}
