<?php

use App\Enums\IncidentCategory;
use App\Enums\IncidentStatus;
use App\Enums\UserStatus;
use App\Features\Incidents\Actions\SubmitIncidentAction;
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

test('Care Center admin can filter, update status, add confidential notes, print, and export CSV safely', function (): void {
    $admin = User::factory()->create([
        'email' => 'care@cvnhs.edu.ph',
        'password' => Hash::make('AdminPass123!'),
        'status' => UserStatus::Active,
    ]);
    $admin->assignRole('admin');

    $studentProfile = app(CreateStudentAction::class)->execute([
        'lrn' => '123456789012',
        'first_name' => 'Ana',
        'middle_name' => null,
        'last_name' => 'Garcia',
        'suffix' => null,
        'birthday' => '2007-08-19',
    ]);
    $student = $studentProfile->user;

    $submit = app(SubmitIncidentAction::class);

    $namedIncident = $submit->execute($student, [
        'category' => IncidentCategory::PhysicalViolence->value,
        'is_anonymous' => false,
        'occurred_at' => '2026-12-01 10:30:00',
        'location' => '=CMD|calc!A0 Main Gate',
        'description' => 'Altercation occurred near the main gate.',
    ]);

    $anonymousIncident = $submit->execute($student, [
        'category' => IncidentCategory::Bullying->value,
        'is_anonymous' => true,
        'occurred_at' => '2026-12-02 14:00:00',
        'location' => 'Canteen',
        'description' => 'Student was cornered and threatened behind the canteen.',
    ]);

    // Filter by category
    $this->actingAs($admin)
        ->get(route('admin.incidents.index', ['category' => IncidentCategory::Bullying->value]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('incidents.data', 1)
            ->where('incidents.data.0.reference_code', $anonymousIncident->reference_code),
        );

    // Status update + status log
    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $namedIncident->reference_code]), [
            'status' => IncidentStatus::Investigating->value,
            'remarks' => 'Guidance counselor assigned for interview.',
        ])
        ->assertRedirect();

    expect($namedIncident->fresh()->status)->toBe(IncidentStatus::Investigating);

    // Invalid status transition (resolved -> submitted) rejected
    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $namedIncident->reference_code]), [
            'status' => IncidentStatus::Resolved->value,
        ])
        ->assertRedirect();

    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $namedIncident->reference_code]), [
            'status' => IncidentStatus::Submitted->value,
        ])
        ->assertSessionHasErrors('status');

    // Internal notes visible to admin, hidden from student
    $this->actingAs($admin)
        ->post(route('admin.incidents.notes', ['incident' => $namedIncident->reference_code]), [
            'body' => 'Parent conference scheduled for Friday morning.',
        ])
        ->assertRedirect();

    $this->actingAs($admin)
        ->get(route('admin.incidents.show', ['incident' => $namedIncident->reference_code]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('incident.notes', 1));

    $student->forceFill(['must_change_password' => false])->save();

    $this->actingAs($student)
        ->get(route('incidents.show', ['incident' => $namedIncident->reference_code]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('incident.notes', 0));

    // Print view renders cleanly with anonymous redaction
    $this->actingAs($admin)
        ->get(route('admin.incidents.print', ['incident' => $anonymousIncident->reference_code]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/incidents/print')
            ->where('incident.reporter_display_name', 'Anonymous Student')
            ->where('incident.reporter_lrn', null),
        );

    // CSV Export neutralizes formula injection and protects anonymous reporter
    $exportResponse = $this->actingAs($admin)
        ->get(route('admin.incidents.export'));

    $exportResponse->assertOk();
    $csvContent = $exportResponse->streamedContent();

    expect($csvContent)
        ->toContain("'=CMD|calc!A0 Main Gate")
        ->toContain('Anonymous Student')
        ->toContain('123456789012');
});
