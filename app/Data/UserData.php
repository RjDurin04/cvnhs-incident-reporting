<?php

namespace App\Data;

use App\Enums\UserStatus;
use App\Models\User;
use Carbon\CarbonInterface;
use Laravel\Fortify\Features;
use Spatie\LaravelData\Attributes\MapOutputName;
use Spatie\LaravelData\Data;
use Spatie\LaravelData\Mappers\SnakeCaseMapper;

#[MapOutputName(SnakeCaseMapper::class)]
class UserData extends Data
{
    /**
     * @param  array<int, string>  $roles
     * @param  array<int, string>  $permissions
     */
    public function __construct(
        public int $id,
        public string $name,
        public ?string $email,
        public ?string $lrn,
        public bool $mustChangePassword,
        public UserStatus $status,
        public ?string $emailVerifiedAt,
        public bool $twoFactorEnabled,
        public array $roles,
        public array $permissions,
        public ?string $createdAt,
        public ?string $updatedAt,
    ) {}

    public static function fromModel(User $user): self
    {
        $user->loadMissing('roles', 'permissions');

        $status = $user->status instanceof UserStatus
            ? $user->status
            : UserStatus::from((string) $user->status);

        $emailVerifiedAt = $user->email_verified_at instanceof CarbonInterface
            ? $user->email_verified_at->toISOString()
            : $user->email_verified_at;

        $createdAt = $user->created_at instanceof CarbonInterface
            ? $user->created_at->toISOString()
            : $user->created_at;

        $updatedAt = $user->updated_at instanceof CarbonInterface
            ? $user->updated_at->toISOString()
            : $user->updated_at;

        return new self(
            id: $user->id,
            name: $user->name,
            email: $user->email,
            lrn: $user->lrn,
            mustChangePassword: (bool) $user->must_change_password,
            status: $status,
            emailVerifiedAt: $emailVerifiedAt,
            twoFactorEnabled: Features::enabled(Features::twoFactorAuthentication())
                && $user->hasEnabledTwoFactorAuthentication(),
            roles: $user->getRoleNames()->values()->all(),
            permissions: $user->getAllPermissions()->pluck('name')->values()->all(),
            createdAt: $createdAt,
            updatedAt: $updatedAt,
        );
    }
}
