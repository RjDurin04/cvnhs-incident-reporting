<?php

namespace App\Features\Students\Queries;

use App\Enums\UserStatus;
use App\Models\StudentProfile;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Pagination\LengthAwarePaginator;

class AdminStudentIndexQuery
{
    /**
     * @param  array{search?: ?string, status?: ?string}  $filters
     * @return LengthAwarePaginator<int, StudentProfile>
     */
    public function execute(array $filters, int $perPage = 15): LengthAwarePaginator
    {
        $search = trim((string) ($filters['search'] ?? ''));
        $status = $filters['status'] ?? null;

        return StudentProfile::query()
            ->with('user')
            ->when($search !== '', function (Builder $query) use ($search): void {
                $like = '%'.addcslashes($search, '%_\\').'%';

                $query->where(function (Builder $nested) use ($like): void {
                    $nested->whereLike('lrn', $like, caseSensitive: false)
                        ->orWhereLike('first_name', $like, caseSensitive: false)
                        ->orWhereLike('middle_name', $like, caseSensitive: false)
                        ->orWhereLike('last_name', $like, caseSensitive: false);
                });
            })
            ->when(
                is_string($status) && UserStatus::tryFrom($status) !== null,
                fn (Builder $query) => $query->whereHas(
                    'user',
                    fn (Builder $userQuery) => $userQuery->where('status', $status),
                ),
            )
            ->orderBy('last_name')
            ->orderBy('first_name')
            ->paginate($perPage)
            ->withQueryString();
    }
}
