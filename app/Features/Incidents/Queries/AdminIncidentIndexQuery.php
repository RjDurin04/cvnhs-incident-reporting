<?php

namespace App\Features\Incidents\Queries;

use App\Enums\IncidentCategory;
use App\Enums\IncidentSeverity;
use App\Enums\IncidentStatus;
use App\Models\Incident;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

class AdminIncidentIndexQuery
{
    /**
     * @param  array{
     *     search?: ?string,
     *     category?: ?string,
     *     severity?: ?string,
     *     status?: ?string,
     *     anonymity?: ?string,
     *     date_from?: ?string,
     *     date_to?: ?string,
     *     scope?: ?string
     * }  $filters
     * @return Builder<Incident>
     */
    public function buildQuery(array $filters): Builder
    {
        $search = trim((string) ($filters['search'] ?? ''));
        $category = $filters['category'] ?? null;
        $severity = $filters['severity'] ?? null;
        $status = $filters['status'] ?? null;
        $anonymity = $filters['anonymity'] ?? null;
        $dateFrom = $filters['date_from'] ?? null;
        $dateTo = $filters['date_to'] ?? null;
        $scope = $filters['scope'] ?? null;

        return Incident::query()
            ->with(['reporter'])
            ->withCount('evidences')
            ->when(
                $scope === 'active',
                fn (Builder $query) => $query->where('status', '!=', IncidentStatus::Resolved->value),
            )
            ->when(
                $scope === 'history',
                fn (Builder $query) => $query->where('status', IncidentStatus::Resolved->value),
            )
            ->when($search !== '', function (Builder $query) use ($search): void {
                $like = '%'.addcslashes($search, '%_\\').'%';

                $query->where(function (Builder $nested) use ($like): void {
                    $nested->whereLike('reference_code', $like, caseSensitive: false)
                        ->orWhereLike('location', $like, caseSensitive: false)
                        ->orWhereLike('description', $like, caseSensitive: false)
                        // Strictly never match reporter identity on anonymous reports
                        ->orWhere(function (Builder $named) use ($like): void {
                            $named->where('is_anonymous', false)
                                ->whereHas('reporter', function (Builder $userQuery) use ($like): void {
                                    $userQuery->whereLike('name', $like, caseSensitive: false)
                                        ->orWhereLike('lrn', $like, caseSensitive: false);
                                });
                        });
                });
            })
            ->when(
                is_string($category) && IncidentCategory::tryFrom($category) !== null,
                fn (Builder $query) => $query->where('category', $category),
            )
            ->when(
                is_string($severity) && IncidentSeverity::tryFrom($severity) !== null,
                function (Builder $query) use ($severity): void {
                    $severityEnum = IncidentSeverity::from($severity);
                    $matchingCategories = array_map(
                        fn (IncidentCategory $cat): string => $cat->value,
                        IncidentCategory::forSeverity($severityEnum),
                    );
                    $query->whereIn('category', $matchingCategories);
                },
            )
            ->when(
                is_string($status) && IncidentStatus::tryFrom($status) !== null,
                fn (Builder $query) => $query->where('status', $status),
            )
            ->when(
                $anonymity === 'anonymous',
                fn (Builder $query) => $query->where('is_anonymous', true),
            )
            ->when(
                $anonymity === 'named',
                fn (Builder $query) => $query->where('is_anonymous', false),
            )
            ->when(
                is_string($dateFrom) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateFrom) === 1,
                fn (Builder $query) => $query->whereDate('occurred_at', '>=', $dateFrom),
            )
            ->when(
                is_string($dateTo) && preg_match('/^\d{4}-\d{2}-\d{2}$/', $dateTo) === 1,
                fn (Builder $query) => $query->whereDate('occurred_at', '<=', $dateTo),
            )
            ->when(
                $scope === 'history',
                fn (Builder $query) => $query->orderByDesc('resolved_at')->orderByDesc('updated_at')->orderByDesc('id'),
                fn (Builder $query) => $query->orderByDesc('created_at')->orderByDesc('id'),
            );
    }

    /**
     * @param  array<string, mixed>  $filters
     * @return LengthAwarePaginator<int, Incident>
     */
    public function execute(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        return $this->buildQuery($filters)->paginate($perPage)->withQueryString();
    }
}
