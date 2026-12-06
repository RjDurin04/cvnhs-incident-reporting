<?php

namespace App\Http\Controllers;

use App\Enums\IncidentStatus;
use App\Features\Incidents\Data\IncidentListItemData;
use App\Models\Incident;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        $baseQuery = Incident::query()->where('reporter_id', $user?->id);

        $stats = [
            'total' => (clone $baseQuery)->count(),
            'pending' => (clone $baseQuery)
                ->whereIn('status', [
                    IncidentStatus::Submitted->value,
                    IncidentStatus::UnderReview->value,
                    IncidentStatus::Investigating->value,
                ])
                ->count(),
            'resolved' => (clone $baseQuery)
                ->where('status', IncidentStatus::Resolved->value)
                ->count(),
        ];

        $recentIncidents = (clone $baseQuery)
            ->withCount('evidences')
            ->orderByDesc('created_at')
            ->limit(5)
            ->get()
            ->map(fn (Incident $incident): array => IncidentListItemData::fromModel($incident)->toArray())
            ->all();

        return Inertia::render('dashboard', [
            'stats' => $stats,
            'recentIncidents' => $recentIncidents,
        ]);
    }
}
