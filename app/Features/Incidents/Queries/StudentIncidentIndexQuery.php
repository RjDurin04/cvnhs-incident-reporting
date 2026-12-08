<?php

namespace App\Features\Incidents\Queries;

use App\Enums\IncidentStatus;
use App\Models\Incident;
use App\Models\User;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

class StudentIncidentIndexQuery
{
    /**
     * @param  array{status?: ?string}  $filters
     * @return LengthAwarePaginator<int, Incident>
     */
    public function execute(User $student, array $filters = [], int $perPage = 10): LengthAwarePaginator
    {
        $status = $filters['status'] ?? null;

        return Incident::query()
            ->where('reporter_id', $student->id)
            ->withCount([
                'evidences' => fn (Builder $query) => $query->where('is_admin_only', false),
            ])
            ->when(
                is_string($status) && IncidentStatus::tryFrom($status) !== null,
                fn (Builder $query) => $query->where('status', $status),
            )
            ->orderByDesc('created_at')
            ->orderByDesc('id')
            ->paginate($perPage)
            ->withQueryString();
    }
}
