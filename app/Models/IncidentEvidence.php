<?php

namespace App\Models;

use App\Enums\EvidenceMediaType;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'incident_id',
    'is_admin_only',
    'disk',
    'path',
    'original_name',
    'mime_type',
    'media_type',
    'size_bytes',
    'checksum_sha256',
])]
class IncidentEvidence extends Model
{
    protected $table = 'incident_evidences';

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_admin_only' => 'boolean',
            'media_type' => EvidenceMediaType::class,
            'size_bytes' => 'integer',
        ];
    }

    /**
     * @return BelongsTo<Incident, $this>
     */
    public function incident(): BelongsTo
    {
        return $this->belongsTo(Incident::class);
    }
}
