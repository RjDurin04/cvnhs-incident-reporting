<?php

namespace Tests\Feature\Authorization;

use App\Enums\Permission as PermissionEnum;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Fortify\Features;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;
use Tests\TestCase;

class PermissionDashboardAccessTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_visit_dashboard_directly(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $this->actingAs($admin)
            ->get(route('dashboard'))
            ->assertOk();
    }

    public function test_admin_can_visit_admin_dashboard_without_two_factor_when_two_factor_feature_is_disabled(): void
    {
        $this->seed(RolePermissionSeeder::class);

        config(['fortify.features' => [
            Features::registration(),
            Features::resetPasswords(),
            Features::emailVerification(),
            Features::passkeys(['confirmPassword' => true]),
        ]]);

        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertOk();
    }

    public function test_direct_admin_permission_can_visit_admin_dashboard_without_admin_role(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $this->enableTwoFactorFeature();

        $user = User::factory()->withTwoFactor()->create();
        $user->givePermissionTo(PermissionEnum::AccessAdmin->value);

        $this->actingAs($user)
            ->get(route('admin.dashboard'))
            ->assertOk();
    }

    public function test_admin_permission_requires_two_factor_to_visit_admin_dashboard_when_feature_is_enabled(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $this->enableTwoFactorFeature();

        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertRedirect(route('security.edit'))
            ->assertSessionHasErrors('two_factor');
    }

    public function test_admin_role_without_admin_access_permission_cannot_visit_admin_dashboard(): void
    {
        $this->seed(RolePermissionSeeder::class);

        Role::findByName('admin', 'web')
            ->revokePermissionTo(PermissionEnum::AccessAdmin->value);

        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $admin = User::factory()->create();
        $admin->assignRole('admin');

        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertForbidden();
    }

    private function enableTwoFactorFeature(): void
    {
        config(['fortify.features' => [
            Features::registration(),
            Features::resetPasswords(),
            Features::emailVerification(),
            Features::twoFactorAuthentication([
                'confirm' => true,
                'confirmPassword' => true,
            ]),
            Features::passkeys(['confirmPassword' => true]),
        ]]);
    }
}
