<?php

namespace App\Features\Students\Data;

use App\Enums\UserStatus;
use App\Features\Students\Services\StudentNameNormalizer;
use App\Models\StudentProfile;
use Carbon\CarbonInterface;
use Spatie\LaravelData\Attributes\MapOutputName;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Mappers\SnakeCaseMapper;

#[MapOutputName(SnakeCaseMapper::class)]
class StudentData extends Data
{
    public function __construct(
        public int $id,
        public int $userId,
        public string $lrn,
        public string $firstName,
        public ?string $middleName,
        public string $lastName,
        public ?string $suffix,
        public string $fullName,
        public ?string $email,
        public string $birthday,
        public UserStatus $status,
        public bool $mustChangePassword,
        public ?string $createdAt,
    ) {}

    public static function fromModel(StudentProfile $profile): self
    {
        $profile->loadMissing('user');
        $user = $profile->user;

        $status = $user->status instanceof UserStatus
            ? $user->status
            : UserStatus::from((string) $user->status);

        $createdAt = $profile->created_at instanceof CarbonInterface
            ? $profile->created_at->toISOString()
            : $profile->created_at;

        $birthday = $profile->birthday instanceof CarbonInterface
            ? $profile->birthday->format('Y-m-d')
            : (string) $profile->birthday;

        $normalizer = app(StudentNameNormalizer::class);
        $firstName = $normalizer->normalizeRequiredName($profile->first_name);
        $middleName = $normalizer->normalizeName($profile->middle_name);
        $lastName = $normalizer->normalizeRequiredName($profile->last_name);
        $suffix = $normalizer->normalizeSuffix($profile->suffix);

        return new self(
            id: $profile->id,
            userId: $profile->user_id,
            lrn: $profile->lrn,
            firstName: $firstName,
            middleName: $middleName,
            lastName: $lastName,
            suffix: $suffix,
            fullName: $profile->fullName(),
            email: $user->email,
            birthday: $birthday,
            status: $status,
            mustChangePassword: (bool) $user->must_change_password,
            createdAt: $createdAt,
        );
    }
}
