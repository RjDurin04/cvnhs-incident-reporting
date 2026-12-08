<?php

namespace App\Http\Controllers\Admin;

use App\Enums\IncidentCategory;
use App\Enums\IncidentSeverity;
use App\Enums\IncidentStatus;
use App\Features\Incidents\Actions\AddIncidentNoteAction;
use App\Features\Incidents\Actions\DeleteIncidentAction;
use App\Features\Incidents\Actions\UpdateIncidentStatusAction;
use App\Features\Incidents\Data\IncidentData;
use App\Features\Incidents\Data\IncidentListItemData;
use App\Features\Incidents\Queries\AdminIncidentIndexQuery;
use App\Features\Incidents\Services\IncidentCsvExporter;
use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreIncidentNoteRequest;
use App\Http\Requests\Admin\UpdateIncidentStatusRequest;
use App\Models\Incident;
use App\Support\AuthAudit;
use App\Support\NotificationSettings;
use App\Support\SecuritySettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class IncidentController extends Controller
{
    public function index(Request $request, AdminIncidentIndexQuery $query): Response
    {
        Gate::authorize('viewAny', Incident::class);

        $filters = $request->only([
            'search',
            'category',
            'severity',
            'status',
            'anonymity',
            'date_from',
            'date_to',
        ]);

        $paginator = $query->execute([
            ...$filters,
            'scope' => 'active',
        ]);

        return Inertia::render('admin/incidents/index', [
            'incidents' => $paginator->through(
                fn (Incident $incident): array => IncidentListItemData::fromModel($incident)->toArray(),
            ),
            'filters' => [
                'search' => (string) ($filters['search'] ?? ''),
                'category' => (string) ($filters['category'] ?? ''),
                'severity' => (string) ($filters['severity'] ?? ''),
                'status' => (string) ($filters['status'] ?? ''),
                'anonymity' => (string) ($filters['anonymity'] ?? ''),
                'date_from' => (string) ($filters['date_from'] ?? ''),
                'date_to' => (string) ($filters['date_to'] ?? ''),
            ],
            'categories' => IncidentCategory::options(),
            'severities' => IncidentSeverity::options(),
            'statuses' => IncidentStatus::activeOptions(),
            'canDeleteRecords' => SecuritySettings::canDeleteRecords(),
        ]);
    }

    public function history(Request $request, AdminIncidentIndexQuery $query): Response
    {
        Gate::authorize('viewAny', Incident::class);

        $filters = $request->only([
            'search',
            'category',
            'severity',
            'anonymity',
            'date_from',
            'date_to',
        ]);

        $paginator = $query->execute([
            ...$filters,
            'scope' => 'history',
        ]);

        return Inertia::render('admin/incidents/history', [
            'incidents' => $paginator->through(
                fn (Incident $incident): array => IncidentListItemData::fromModel($incident)->toArray(),
            ),
            'filters' => [
                'search' => (string) ($filters['search'] ?? ''),
                'category' => (string) ($filters['category'] ?? ''),
                'severity' => (string) ($filters['severity'] ?? ''),
                'anonymity' => (string) ($filters['anonymity'] ?? ''),
                'date_from' => (string) ($filters['date_from'] ?? ''),
                'date_to' => (string) ($filters['date_to'] ?? ''),
            ],
            'categories' => IncidentCategory::options(),
            'severities' => IncidentSeverity::options(),
            'canDeleteRecords' => SecuritySettings::canDeleteRecords(),
        ]);
    }

    public function show(Incident $incident): Response
    {
        Gate::authorize('view', $incident);

        if ($incident->viewed_at === null) {
            $incident->forceFill(['viewed_at' => now()])->save();
        }

        $status = $incident->status instanceof IncidentStatus
            ? $incident->status
            : IncidentStatus::from((string) $incident->status);

        return Inertia::render('admin/incidents/show', [
            'incident' => IncidentData::fromModel($incident, isAdminContext: true)->toArray(),
            'canDeleteRecords' => SecuritySettings::canDeleteRecords(),
            'canResendNotification' => $status === IncidentStatus::Submitted
                && NotificationSettings::hasRequiredRecipients(),
        ]);
    }

    public function updateStatus(
        UpdateIncidentStatusRequest $request,
        Incident $incident,
        UpdateIncidentStatusAction $updateStatus,
    ): RedirectResponse {
        Gate::authorize('updateStatus', $incident);

        $nextStatus = IncidentStatus::from($request->validated('status'));

        $documents = $request->file('documents', []);

        $updateStatus->execute(
            $incident,
            $nextStatus,
            $request->user(),
            $request->validated('remarks'),
            $request->validated('findings'),
            is_array($documents) ? $documents : [],
            $request->validated('dismissal_reason'),
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => sprintf('Report %s updated to %s.', $incident->reference_code, $nextStatus->label()),
        ]);

        return back();
    }

    public function storeNote(
        StoreIncidentNoteRequest $request,
        Incident $incident,
        AddIncidentNoteAction $addNote,
    ): RedirectResponse {
        Gate::authorize('addNote', $incident);

        $addNote->execute($incident, $request->user(), $request->validated('body'));

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Internal Care Center note saved.',
        ]);

        return back();
    }

    public function print(Incident $incident): Response
    {
        Gate::authorize('print', $incident);

        return Inertia::render('admin/incidents/print', [
            'incident' => IncidentData::fromModel($incident, isAdminContext: true)->toArray(),
            'generatedAt' => now()->format('F j, Y g:i A'),
        ]);
    }

    public function export(Request $request, IncidentCsvExporter $exporter): StreamedResponse
    {
        Gate::authorize('export', Incident::class);

        $filters = $request->only([
            'search',
            'category',
            'severity',
            'status',
            'anonymity',
            'date_from',
            'date_to',
            'scope',
        ]);

        return $exporter->stream($filters, $request->user());
    }

    public function resendNotification(Request $request, Incident $incident): RedirectResponse
    {
        Gate::authorize('view', $incident);

        $status = $incident->status instanceof IncidentStatus
            ? $incident->status
            : IncidentStatus::from((string) $incident->status);

        if ($status !== IncidentStatus::Submitted) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Notification emails can only be resent for reports that are still Filed.',
            ]);

            return back();
        }

        if (! NotificationSettings::hasRequiredRecipients()) {
            Inertia::flash('toast', [
                'type' => 'error',
                'message' => 'Configure at least one TO email recipient in Settings → Email Notifications first.',
            ]);

            return back();
        }

        $queued = NotificationSettings::dispatchNewIncidentEmail($incident);

        AuthAudit::record('incident_notification_resent', [
            'actor' => $request->user(),
            'login_identifier' => $incident->reference_code,
            'success' => $queued,
        ]);

        Inertia::flash('toast', [
            'type' => $queued ? 'success' : 'error',
            'message' => $queued
                ? sprintf('Notification email for %s has been resent to configured recipients.', $incident->reference_code)
                : 'Unable to send notification email right now. Please check mail configuration.',
        ]);

        return back();
    }

    public function destroy(
        Request $request,
        Incident $incident,
        DeleteIncidentAction $deleteIncident,
    ): RedirectResponse {
        Gate::authorize('delete', $incident);

        $wasResolved = $incident->status === IncidentStatus::Resolved;
        $deleted = $deleteIncident->execute($incident, $request->user());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => sprintf('Incident report %s has been permanently deleted.', $deleted['reference_code']),
        ]);

        return redirect()->route($wasResolved ? 'admin.incidents.history' : 'admin.incidents.index');
    }
}
