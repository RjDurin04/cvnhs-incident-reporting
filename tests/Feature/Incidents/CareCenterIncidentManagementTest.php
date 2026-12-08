<?php

use App\Enums\IncidentCategory;
use App\Enums\IncidentStatus;
use App\Enums\UserStatus;
use App\Features\Incidents\Actions\SubmitIncidentAction;
use App\Features\Students\Actions\CreateStudentAction;
use App\Models\Incident;
use App\Models\User;
use App\Support\SecuritySettings;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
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

    // Sequential status updates: Filed cannot jump directly to Investigating or Resolved
    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $namedIncident->reference_code]), [
            'status' => IncidentStatus::Investigating->value,
        ])
        ->assertSessionHasErrors('status');

    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $namedIncident->reference_code]), [
            'status' => IncidentStatus::UnderReview->value,
            'remarks' => 'Initial review started.',
        ])
        ->assertRedirect();

    expect($namedIncident->fresh()->status)->toBe(IncidentStatus::UnderReview);

    // Under Review cannot jump directly to Resolved
    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $namedIncident->reference_code]), [
            'status' => IncidentStatus::Resolved->value,
            'findings' => 'Skipped investigation.',
        ])
        ->assertSessionHasErrors('status');

    // Under Review -> Investigating
    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $namedIncident->reference_code]), [
            'status' => IncidentStatus::Investigating->value,
            'remarks' => 'Guidance counselor assigned for interview.',
        ])
        ->assertRedirect();

    expect($namedIncident->fresh()->status)->toBe(IncidentStatus::Investigating);

    // Investigating -> Resolved requires findings
    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $namedIncident->reference_code]), [
            'status' => IncidentStatus::Resolved->value,
        ])
        ->assertSessionHasErrors('findings');

    // Investigating -> Resolved with findings succeeds
    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $namedIncident->reference_code]), [
            'status' => IncidentStatus::Resolved->value,
            'findings' => 'Both parties interviewed and mediation agreement signed.',
            'remarks' => 'Case resolved.',
        ])
        ->assertRedirect();

    expect($namedIncident->fresh()->status)->toBe(IncidentStatus::Resolved);
    expect($namedIncident->fresh()->findings)->toBe('Both parties interviewed and mediation agreement signed.');

    // Resolved is terminal: no further status transitions allowed
    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $namedIncident->reference_code]), [
            'status' => IncidentStatus::UnderReview->value,
        ])
        ->assertSessionHasErrors('status');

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

test('resolved incidents move from incident reports page to history page and lock status updates', function (): void {
    $admin = User::factory()->create([
        'email' => 'care-history@cvnhs.edu.ph',
        'password' => Hash::make('AdminPass123!'),
        'status' => UserStatus::Active,
    ]);
    $admin->assignRole('admin');

    $studentProfile = app(CreateStudentAction::class)->execute([
        'lrn' => '123456789099',
        'first_name' => 'Juan',
        'middle_name' => null,
        'last_name' => 'Dela Cruz',
        'suffix' => null,
        'birthday' => '2007-05-10',
    ]);
    $student = $studentProfile->user;
    $student->forceFill(['must_change_password' => false])->save();

    $submit = app(SubmitIncidentAction::class);

    $activeIncident = $submit->execute($student, [
        'category' => IncidentCategory::Bullying->value,
        'is_anonymous' => false,
        'occurred_at' => '2026-12-01 09:00:00',
        'location' => 'Hallway A',
        'description' => 'Active report still under review.',
    ]);

    $resolvedIncident = $submit->execute($student, [
        'category' => IncidentCategory::PhysicalViolence->value,
        'is_anonymous' => false,
        'occurred_at' => '2026-12-02 11:00:00',
        'location' => 'Gymnasium',
        'description' => 'Incident that will be marked resolved.',
    ]);

    // Progress sequentially: Filed -> Under Review -> Investigating -> Resolved
    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $resolvedIncident->reference_code]), [
            'status' => IncidentStatus::UnderReview->value,
        ])
        ->assertRedirect();

    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $resolvedIncident->reference_code]), [
            'status' => IncidentStatus::Investigating->value,
        ])
        ->assertRedirect();

    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $resolvedIncident->reference_code]), [
            'status' => IncidentStatus::Resolved->value,
            'findings' => 'Mediation completed and parent notified.',
            'remarks' => 'Case resolved after mediation.',
        ])
        ->assertRedirect();

    // Active Incident Reports page excludes resolved incidents and omits Resolved from status filter options
    $this->actingAs($admin)
        ->get(route('admin.incidents.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/incidents/index')
            ->has('incidents.data', 1)
            ->where('incidents.data.0.reference_code', $activeIncident->reference_code)
            ->where('statuses', fn ($statuses) => collect($statuses)->pluck('value')->doesntContain(IncidentStatus::Resolved->value)),
        );

    // Even querying ?status=resolved on active index does not leak resolved incidents
    $this->actingAs($admin)
        ->get(route('admin.incidents.index', ['status' => IncidentStatus::Resolved->value]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('incidents.data', 0));

    // History page lists only resolved incidents
    $this->actingAs($admin)
        ->get(route('admin.incidents.history'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('admin/incidents/history')
            ->has('incidents.data', 1)
            ->where('incidents.data.0.reference_code', $resolvedIncident->reference_code),
        );

    // Resolved incident detail exposes findings and zero allowed_transitions
    $this->actingAs($admin)
        ->get(route('admin.incidents.show', ['incident' => $resolvedIncident->reference_code]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('incident.findings', 'Mediation completed and parent notified.')
            ->has('incident.allowed_transitions', 0),
        );

    // Scoped CSV exports respect active vs history separation
    $activeCsv = $this->actingAs($admin)
        ->get(route('admin.incidents.export', ['scope' => 'active']))
        ->assertOk()
        ->streamedContent();

    expect($activeCsv)
        ->toContain($activeIncident->reference_code)
        ->not->toContain($resolvedIncident->reference_code);

    $historyCsv = $this->actingAs($admin)
        ->get(route('admin.incidents.export', ['scope' => 'history']))
        ->assertOk()
        ->streamedContent();

    expect($historyCsv)
        ->toContain($resolvedIncident->reference_code)
        ->not->toContain($activeIncident->reference_code);

    // Students cannot access admin history page
    $this->actingAs($student)
        ->get(route('admin.incidents.history'))
        ->assertForbidden();
});

test('incident report deletion is blocked when deletion protection is ON and allowed when OFF', function (): void {
    Storage::fake('local');

    $admin = User::factory()->create([
        'email' => 'care-delete@cvnhs.edu.ph',
        'password' => Hash::make('AdminPass123!'),
        'status' => UserStatus::Active,
    ]);
    $admin->assignRole('admin');

    $studentProfile = app(CreateStudentAction::class)->execute([
        'lrn' => '123456789077',
        'first_name' => 'Elena',
        'middle_name' => null,
        'last_name' => 'Santos',
        'suffix' => null,
        'birthday' => '2007-04-20',
    ]);
    $student = $studentProfile->user;
    $student->forceFill(['must_change_password' => false])->save();

    $submit = app(SubmitIncidentAction::class);

    $activeIncident = $submit->execute(
        $student,
        [
            'category' => IncidentCategory::Bullying->value,
            'is_anonymous' => false,
            'occurred_at' => '2026-12-03 08:30:00',
            'location' => 'Room 201',
            'description' => 'Active incident with evidence file.',
        ],
        [UploadedFile::fake()->image('evidence.jpg')],
    );

    $resolvedIncident = $submit->execute($student, [
        'category' => IncidentCategory::Vandalism->value,
        'is_anonymous' => false,
        'occurred_at' => '2026-12-04 10:00:00',
        'location' => 'Library',
        'description' => 'Resolved incident to test history deletion.',
    ]);

    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $resolvedIncident->reference_code]), [
            'status' => IncidentStatus::UnderReview->value,
        ])
        ->assertRedirect();

    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $resolvedIncident->reference_code]), [
            'status' => IncidentStatus::Investigating->value,
        ])
        ->assertRedirect();

    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $resolvedIncident->reference_code]), [
            'status' => IncidentStatus::Resolved->value,
            'findings' => 'Damage repaired and resolved.',
        ])
        ->assertRedirect();

    $evidence = $activeIncident->evidences()->firstOrFail();
    Storage::disk($evidence->disk)->assertExists($evidence->path);

    // Blocked while deletion protection is ON (default)
    $this->actingAs($admin)
        ->get(route('admin.incidents.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('canDeleteRecords', false));

    $this->actingAs($admin)
        ->delete(route('admin.incidents.destroy', ['incident' => $activeIncident->reference_code]))
        ->assertForbidden();

    expect(Incident::query()->find($activeIncident->id))->not->toBeNull();

    // Disable deletion protection
    SecuritySettings::setDeletionProtectionEnabled(false, $admin);

    // Non-admin student still cannot delete even when protection is OFF
    $this->actingAs($student)
        ->delete(route('admin.incidents.destroy', ['incident' => $activeIncident->reference_code]))
        ->assertForbidden();

    // Admin can delete active incident + evidence file
    $this->actingAs($admin)
        ->delete(route('admin.incidents.destroy', ['incident' => $activeIncident->reference_code]))
        ->assertRedirect(route('admin.incidents.index'));

    expect(Incident::query()->find($activeIncident->id))->toBeNull();
    Storage::disk($evidence->disk)->assertMissing($evidence->path);

    $this->assertDatabaseHas('auth_audit_logs', [
        'event' => 'incident_report_deleted',
        'actor_id' => $admin->id,
        'login_identifier' => $activeIncident->reference_code,
        'success' => true,
    ]);

    // Admin can delete resolved incident and is redirected back to history
    $this->actingAs($admin)
        ->delete(route('admin.incidents.destroy', ['incident' => $resolvedIncident->reference_code]))
        ->assertRedirect(route('admin.incidents.history'));

    expect(Incident::query()->find($resolvedIncident->id))->toBeNull();
});

test('admin can attach investigation documents on resolution that remain hidden from the reporter', function (): void {
    Storage::fake('local');

    $admin = User::factory()->create([
        'email' => 'care-docs@cvnhs.edu.ph',
        'password' => Hash::make('AdminPass123!'),
        'status' => UserStatus::Active,
    ]);
    $admin->assignRole('admin');

    $studentProfile = app(CreateStudentAction::class)->execute([
        'lrn' => '123456789088',
        'first_name' => 'Marco',
        'middle_name' => null,
        'last_name' => 'Villanueva',
        'suffix' => null,
        'birthday' => '2007-09-12',
    ]);
    $student = $studentProfile->user;
    $student->forceFill(['must_change_password' => false])->save();

    $submit = app(SubmitIncidentAction::class);

    $incident = $submit->execute(
        $student,
        [
            'category' => IncidentCategory::Bullying->value,
            'is_anonymous' => false,
            'occurred_at' => '2026-12-05 09:15:00',
            'location' => 'Quadrangle',
            'description' => 'Student reported repeated harassment during recess.',
        ],
        [UploadedFile::fake()->image('student-photo.jpg')],
    );

    // Move sequentially to Investigating
    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $incident->reference_code]), [
            'status' => IncidentStatus::UnderReview->value,
        ])
        ->assertRedirect();

    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $incident->reference_code]), [
            'status' => IncidentStatus::Investigating->value,
        ])
        ->assertRedirect();

    // Resolve with findings, remarks, and admin-only investigation document
    $adminDoc = UploadedFile::fake()->createWithContent('witness-statement.txt', 'Confidential witness interview transcript.');

    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $incident->reference_code]), [
            'status' => IncidentStatus::Resolved->value,
            'findings' => 'Witnesses corroborated the report; disciplinary counseling completed.',
            'remarks' => 'Thank you for reporting. Action has been taken.',
            'documents' => [$adminDoc],
        ])
        ->assertRedirect();

    $adminEvidence = $incident->evidences()->where('is_admin_only', true)->firstOrFail();
    Storage::disk($adminEvidence->disk)->assertExists($adminEvidence->path);

    // Admin sees both reporter evidence and admin-only investigation documents
    $this->actingAs($admin)
        ->get(route('admin.incidents.show', ['incident' => $incident->reference_code]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('incident.findings', 'Witnesses corroborated the report; disciplinary counseling completed.')
            ->has('incident.evidences', 1)
            ->has('incident.investigation_documents', 1)
            ->where('incident.investigation_documents.0.id', $adminEvidence->id),
        );

    // Admin can download the investigation document
    $this->actingAs($admin)
        ->get(route('admin.incidents.evidence.show', [
            'incident' => $incident->reference_code,
            'evidence' => $adminEvidence->id,
        ]))
        ->assertOk();

    // Reporter sees findings and remarks, ONLY their own evidence, and ZERO investigation documents
    $this->actingAs($student)
        ->get(route('incidents.show', ['incident' => $incident->reference_code]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('incident.findings', 'Witnesses corroborated the report; disciplinary counseling completed.')
            ->has('incident.evidences', 1)
            ->has('incident.investigation_documents', 0),
        );

    // Reporter's index evidences_count excludes admin-only investigation documents
    $this->actingAs($student)
        ->get(route('incidents.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('incidents.data.0.evidences_count', 1),
        );

    // Reporter cannot download admin-only document via student route (404) or admin route (403)
    $this->actingAs($student)
        ->get(route('incidents.evidence.show', [
            'incident' => $incident->reference_code,
            'evidence' => $adminEvidence->id,
        ]))
        ->assertNotFound();

    $this->actingAs($student)
        ->get(route('admin.incidents.evidence.show', [
            'incident' => $incident->reference_code,
            'evidence' => $adminEvidence->id,
        ]))
        ->assertForbidden();
});

test('uploaded images are downscaled and compressed and PDF/TXT documents support inline previews', function (): void {
    Storage::fake('local');

    $admin = User::factory()->create([
        'email' => 'care-media@cvnhs.edu.ph',
        'password' => Hash::make('AdminPass123!'),
        'status' => UserStatus::Active,
    ]);
    $admin->assignRole('admin');

    $studentProfile = app(CreateStudentAction::class)->execute([
        'lrn' => '123456789066',
        'first_name' => 'Sofia',
        'middle_name' => null,
        'last_name' => 'Mendoza',
        'suffix' => null,
        'birthday' => '2007-03-14',
    ]);
    $student = $studentProfile->user;
    $student->forceFill(['must_change_password' => false])->save();

    $largeImage = UploadedFile::fake()->image('large-photo.jpg', 2400, 1600);
    $txtDoc = UploadedFile::fake()->createWithContent('statement.txt', 'Plain text statement preview.');

    $incident = app(SubmitIncidentAction::class)->execute(
        $student,
        [
            'category' => IncidentCategory::FacilitySafetyHazard->value,
            'is_anonymous' => false,
            'occurred_at' => '2026-12-06 10:00:00',
            'location' => 'Science Building',
            'description' => 'Broken railing on the second floor stairs.',
        ],
        [$largeImage, $txtDoc],
    );

    $storedImage = $incident->evidences()->where('mime_type', 'image/jpeg')->firstOrFail();
    $storedImagePath = Storage::disk($storedImage->disk)->path($storedImage->path);
    $dimensions = getimagesize($storedImagePath);

    expect($dimensions)->not->toBeFalse();
    expect($dimensions[0])->toBeLessThanOrEqual(1920);
    expect($dimensions[1])->toBeLessThanOrEqual(1920);
    expect($storedImage->size_bytes)->toBe(filesize($storedImagePath));

    $storedTxt = $incident->evidences()->where('mime_type', 'text/plain')->firstOrFail();

    // Admin detail includes preview_url for TXT document
    $this->actingAs($admin)
        ->get(route('admin.incidents.show', ['incident' => $incident->reference_code]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('incident.evidences.1.preview_url', fn ($url) => is_string($url) && str_contains($url, 'inline=1')),
        );

    // Inline preview serves Content-Disposition: inline with UTF-8 text/plain
    $inlineResponse = $this->actingAs($admin)
        ->get(route('admin.incidents.evidence.show', [
            'incident' => $incident->reference_code,
            'evidence' => $storedTxt->id,
            'inline' => 1,
        ]))
        ->assertOk();

    expect((string) $inlineResponse->headers->get('Content-Disposition'))->toContain('inline');
    expect((string) $inlineResponse->headers->get('Content-Type'))->toContain('text/plain');
});
