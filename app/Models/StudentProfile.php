<?php

namespace App\Models;

use App\Features\Students\Services\StudentNameNormalizer;
use App\Policies\StudentPolicy;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Attributes\UsePolicy;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[UsePolicy(StudentPolicy::class)]
#[Fillable(['user_id', 'lrn', 'first_name', 'middle_name', 'last_name', 'suffix', 'birthday', 'created_by'])]
class StudentProfile extends Model
{
    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'birthday' => 'immutable_date',
        ];
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * @return BelongsTo<User, $this>
     */
    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function fullName(): string
    {
        $normalizer = app(StudentNameNormalizer::class);

        return trim(collect([
            $normalizer->normalizeName($this->first_name),
            $normalizer->normalizeName($this->middle_name),
            $normalizer->normalizeName($this->last_name),
            $normalizer->normalizeSuffix($this->suffix),
        ])->filter(fn (?string $part): bool => $part !== null && $part !== '')->implode(' '));
    }
}
