<?php

namespace Tests\Feature;

use App\Data\UserData;
use App\Enums\Permission;
use App\Models\AuthAuditLog;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Artisan;
use Inertia\Testing\AssertableInertia as Assert;
use Laravel\Fortify\Features;
use Tests\TestCase;

class TemplateHardeningTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_data_serializes_snake_case_keys_matching_frontend_contract(): void
    {
        $this->seed(RolePermissionSeeder::class);

        $user = User::factory()->unverified()->withTwoFactor()->create();
        $user->assignRole('admin');

        config(['fortify.features' => [
            Features::registration(),
            Features::resetPasswords(),
            Features::emailVerification(),
        ]]);

        $payloadWhenDisabled = UserData::fromModel($user)->toArray();

        $this->assertSame($user->id, $payloadWhenDisabled['id']);
        $this->assertArrayHasKey('email_verified_at', $payloadWhenDisabled);
        $this->assertNull($payloadWhenDisabled['email_verified_at']);
        $this->assertArrayNotHasKey('emailVerifiedAt', $payloadWhenDisabled);
        $this->assertFalse($payloadWhenDisabled['two_factor_enabled']);
        $this->assertContains('admin', $payloadWhenDisabled['roles']);
        $this->assertContains(Permission::AccessAdmin->value, $payloadWhenDisabled['permissions']);
        $this->assertNotNull($payloadWhenDisabled['created_at']);
        $this->assertNotNull($payloadWhenDisabled['updated_at']);

        config(['fortify.features' => [
            Features::twoFactorAuthentication([
                'confirm' => true,
                'confirmPassword' => true,
            ]),
        ]]);

        $payloadWhenEnabled = UserData::fromModel($user)->toArray();
        $this->assertTrue($payloadWhenEnabled['two_factor_enabled']);
    }

    public function test_two_factor_challenge_route_is_unavailable_when_disabled(): void
    {
        if (Features::enabled(Features::twoFactorAuthentication())) {
            $this->markTestSkipped('Two-factor authentication is enabled.');
        }

        $this->get('/two-factor-challenge')->assertNotFound();
    }

    public function test_inertia_shares_snake_case_unverified_user_state_on_profile_page(): void
    {
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)
            ->get(route('profile.edit'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('settings/profile')
                ->where('auth.user.email_verified_at', null)
                ->where('auth.user.two_factor_enabled', false),
            );
    }

    public function test_auth_audit_logs_prune_records_older_than_retention_window(): void
    {
        config(['auth.audit_log_retention_days' => 90]);

        $staleLog = AuthAuditLog::query()->create([
            'event' => 'login_failure',
            'success' => false,
            'created_at' => now()->subDays(91),
        ]);

        $recentLog = AuthAuditLog::query()->create([
            'event' => 'login_success',
            'success' => true,
            'created_at' => now()->subDays(30),
        ]);

        Artisan::call('model:prune', [
            '--model' => [AuthAuditLog::class],
        ]);

        $this->assertDatabaseMissing('auth_audit_logs', ['id' => $staleLog->id]);
        $this->assertDatabaseHas('auth_audit_logs', ['id' => $recentLog->id]);
    }

    public function test_api_health_endpoint_does_not_expose_environment_metadata(): void
    {
        $this->getJson(route('api.v1.health'))
            ->assertOk()
            ->assertExactJson(['status' => 'ok']);
    }
}
