<?php

namespace Tests\Unit;

use App\Enums\UserStatus;
use App\Models\User;
use PHPUnit\Framework\TestCase;

class UserStatusTest extends TestCase
{
    public function test_only_active_status_is_considered_active(): void
    {
        $activeUser = new User(['status' => UserStatus::Active]);
        $this->assertTrue($activeUser->isActive());

        foreach ([
            UserStatus::Inactive,
            UserStatus::Suspended,
            UserStatus::Banned,
            UserStatus::Deactivated,
        ] as $nonActiveStatus) {
            $user = new User(['status' => $nonActiveStatus]);
            $this->assertFalse($user->isActive(), "Expected {$nonActiveStatus->value} to be non-active.");
        }
    }
}
