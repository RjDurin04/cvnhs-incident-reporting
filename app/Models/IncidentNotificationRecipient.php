<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Fillable([
    'email',
    'type',
    'created_by',
])]
class IncidentNotificationRecipient extends Model
{
    public const string TYPE_TO = 'to';

    public const string TYPE_CC = 'cc';

    public const string TYPE_BCC = 'bcc';

    /**
     * @var array<int, string>
     */
    public const array TYPES = [
        self::TYPE_TO,
        self::TYPE_CC,
        self::TYPE_BCC,
    ];

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }
}
