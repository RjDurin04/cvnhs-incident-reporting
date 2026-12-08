<?php

namespace App\Http\Controllers\Student;

use App\Features\Incidents\Services\EvidenceStorageService;
use App\Http\Controllers\Controller;
use App\Models\Incident;
use App\Models\IncidentEvidence;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Symfony\Component\HttpFoundation\Response;

class IncidentEvidenceController extends Controller
{
    public function show(
        Request $request,
        Incident $incident,
        IncidentEvidence $evidence,
        EvidenceStorageService $storageService,
    ): Response {
        abort_unless($evidence->incident_id === $incident->id && ! $evidence->is_admin_only, 404);

        Gate::authorize('viewEvidence', $incident);

        return $storageService->streamResponse($evidence, $request->boolean('inline'));
    }
}
