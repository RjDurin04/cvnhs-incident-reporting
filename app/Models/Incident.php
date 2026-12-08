<?php

namespace App\Models;

use App\Enums\IncidentCategory;
use App\Enums\IncidentStatus;
use App\Policies\IncidentPolicy;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\UsePolicy;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[UsePolicy(IncidentPolicy::class)]
#[Fillable([
    'reference_code',
    'reporter_id',
    'is_anonymous',
    'category',
    'status',
    'occurred_at',
    'location',
    'description',
    'findings',
    'dismissal_reason',
    'assigned_to',
    'reviewed_at',
    'resolved_at',
    'viewed_at',
])]
class Incident extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_anonymous' => 'boolean',
            'category' => IncidentCategory::class,
            'status' => IncidentStatus::class,
            'occurred_at' => 'datetime',
            'reviewed_at' => 'datetime',
            'resolved_at' => 'datetime',
            'viewed_at' => 'datetime',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function reporter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'reporter_id');
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function assignee(): BelongsTo
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }

    /**
     * @return HasMany<IncidentEvidence, $this>
     */
    public function evidences(): HasMany
    {
        return $this->hasMany(IncidentEvidence::class);
    }

    /**
     * @return HasMany<IncidentStatusLog, $this>
     */
    public function statusLogs(): HasMany
    {
        return $this->hasMany(IncidentStatusLog::class)->orderByDesc('created_at')->orderByDesc('id');
    }

    /**
     * @return HasMany<IncidentNote, $this>
     */
    public function notes(): HasMany
    {
        return $this->hasMany(IncidentNote::class)->orderByDesc('created_at')->orderByDesc('id');
    }
}
