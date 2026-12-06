<?php

namespace App\Http\Controllers\Admin;

use App\Enums\IncidentCategory;
use App\Enums\IncidentStatus;
use App\Enums\UserStatus;
use App\Features\Incidents\Data\IncidentListItemData;
use App\Http\Controllers\Controller;
use App\Models\Incident;
use App\Models\StudentProfile;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __invoke(): Response
    {
        $statusCounts = Incident::query()
            ->select('status', DB::raw('count(*) as aggregate'))
            ->groupBy('status')
            ->pluck('aggregate', 'status');

        $categoryCounts = Incident::query()
            ->select('category', DB::raw('count(*) as aggregate'))
            ->groupBy('category')
            ->pluck('aggregate', 'category');

        $totalReports = (int) $statusCounts->sum();
        $submittedCount = (int) ($statusCounts[IncidentStatus::Submitted->value] ?? 0);
        $underReviewCount = (int) ($statusCounts[IncidentStatus::UnderReview->value] ?? 0);
        $investigatingCount = (int) ($statusCounts[IncidentStatus::Investigating->value] ?? 0);
        $resolvedCount = (int) ($statusCounts[IncidentStatus::Resolved->value] ?? 0);
        $anonymousCount = Incident::query()->where('is_anonymous', true)->count();

        $activeStudentsCount = StudentProfile::query()
            ->whereHas('user', fn ($q) => $q->where('status', UserStatus::Active->value))
            ->count();

        $categoryBreakdown = collect(IncidentCategory::cases())
            ->map(fn (IncidentCategory $category): array => [
                'category' => $category->value,
                'label' => $category->label(),
                'count' => (int) ($categoryCounts[$category->value] ?? 0),
            ])
            ->values()
            ->all();

        $recentIncidents = Incident::query()
            ->with(['reporter'])
            ->withCount('evidences')
            ->orderByDesc('created_at')
            ->limit(8)
            ->get()
            ->map(fn (Incident $incident): array => IncidentListItemData::fromModel($incident)->toArray())
            ->all();

        return Inertia::render('admin/dashboard', [
            'stats' => [
                'total_reports' => $totalReports,
                'pending_review' => $submittedCount + $underReviewCount,
                'investigating' => $investigatingCount,
                'resolved' => $resolvedCount,
                'anonymous_reports' => $anonymousCount,
                'active_students' => $activeStudentsCount,
            ],
            'categoryBreakdown' => $categoryBreakdown,
            'recentIncidents' => $recentIncidents,
        ]);
    }
}
