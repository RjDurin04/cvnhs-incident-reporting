<?php

use App\Enums\IncidentCategory;
use App\Enums\UserStatus;
use App\Features\Students\Actions\CreateStudentAction;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RolePermissionSeeder::class);
});

test('home page renders CVNHS incident reporting landing page instead of Laravel default', function (): void {
    $this->get(route('home'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('welcome')
            ->has('categories', count(IncidentCategory::cases())),
        );
});

test('public registration route is disabled', function (): void {
    $this->get('/register')->assertNotFound();
    $this->post('/register', [])->assertNotFound();
});

test('student can authenticate with LRN and default lastname_yyyymmdd password and must set personal password', function (): void {
    $profile = app(CreateStudentAction::class)->execute([
        'lrn' => '123456789012',
        'first_name' => 'Juan',
        'middle_name' => 'Santos',
        'last_name' => 'Diaz',
        'suffix' => null,
        'birthday' => '2002-12-25',
    ]);

    $response = $this->post(route('login.store'), [
        'lrn' => '123456789012',
        'password' => 'diaz_20021225',
        'portal' => 'student',
    ]);

    $this->assertAuthenticatedAs($profile->user);
    $response->assertRedirect(route('student.password.setup', absolute: false));

    // Blocked from incident form until personal password is set
    $this->get(route('incidents.create'))
        ->assertRedirect(route('student.password.setup'));

    // Weak password rejected
    $this->put(route('student.password.update'), [
        'password' => 'weakpass',
        'password_confirmation' => 'weakpass',
    ])->assertSessionHasErrors('password');

    // Strong password accepted
    $this->put(route('student.password.update'), [
        'password' => 'SafeCampus#2026!',
        'password_confirmation' => 'SafeCampus#2026!',
    ])->assertRedirect(route('incidents.create'));

    expect($profile->user->fresh()->must_change_password)->toBeFalse();

    $this->get(route('incidents.create'))->assertOk();
});

test('student cannot authenticate via Care Center admin login portal', function (): void {
    $profile = app(CreateStudentAction::class)->execute([
        'lrn' => '123456789012',
        'first_name' => 'Juan',
        'middle_name' => null,
        'last_name' => 'Diaz',
        'suffix' => null,
        'birthday' => '2002-12-25',
    ]);

    $this->post(route('login.store'), [
        'email' => '123456789012',
        'password' => 'diaz_20021225',
        'portal' => 'admin',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();
});

test('admin cannot authenticate via student login portal', function (): void {
    $admin = User::factory()->create([
        'email' => 'care@cvnhs.edu.ph',
        'password' => Hash::make('AdminPass123!'),
        'status' => UserStatus::Active,
    ]);
    $admin->assignRole('admin');

    $this->post(route('login.store'), [
        'lrn' => 'care@cvnhs.edu.ph',
        'password' => 'AdminPass123!',
        'portal' => 'student',
    ])->assertSessionHasErrors('email');

    $this->assertGuest();

    $this->post(route('login.store'), [
        'email' => 'care@cvnhs.edu.ph',
        'password' => 'AdminPass123!',
        'portal' => 'admin',
    ])->assertRedirect(route('admin.dashboard', absolute: false));

    $this->assertAuthenticatedAs($admin);
});
