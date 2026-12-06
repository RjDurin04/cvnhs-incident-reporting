<?php

namespace App\Http\Controllers\Student;

use App\Enums\IncidentCategory;
use App\Enums\IncidentStatus;
use App\Features\Incidents\Actions\SubmitIncidentAction;
use App\Features\Incidents\Data\IncidentData;
use App\Features\Incidents\Data\IncidentListItemData;
use App\Features\Incidents\Queries\StudentIncidentIndexQuery;
use App\Http\Controllers\Controller;
use App\Http\Requests\Student\StoreIncidentRequest;
use App\Models\Incident;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

class IncidentController extends Controller
{
    public function index(Request $request, StudentIncidentIndexQuery $query): Response
    {
        $paginator = $query->execute($request->user(), $request->only('status'));

        return Inertia::render('student/incidents/index', [
            'incidents' => $paginator->through(
                fn (Incident $incident): array => IncidentListItemData::fromModel($incident)->toArray(),
            ),
            'filters' => [
                'status' => $request->string('status')->toString(),
            ],
            'statuses' => IncidentStatus::options(),
        ]);
    }

    public function create(): Response
    {
        Gate::authorize('create', Incident::class);

        return Inertia::render('student/incidents/create', [
            'categories' => IncidentCategory::options(),
        ]);
    }

    public function store(StoreIncidentRequest $request, SubmitIncidentAction $submitIncident): RedirectResponse
    {
        $validated = $request->validated();
        $evidences = $request->file('evidences', []);

        $incident = $submitIncident->execute(
            $request->user(),
            $validated,
            is_array($evidences) ? $evidences : [],
        );

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => sprintf('Incident report %s submitted safely.', $incident->reference_code),
        ]);

        return redirect()->route('incidents.show', ['incident' => $incident->reference_code]);
    }

    public function show(Incident $incident): Response
    {
        Gate::authorize('view', $incident);

        return Inertia::render('student/incidents/show', [
            'incident' => IncidentData::fromModel($incident, isAdminContext: false)->toArray(),
        ]);
    }
}
