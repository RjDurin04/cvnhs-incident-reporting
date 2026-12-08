<?php

use App\Enums\IncidentCategory;
use App\Enums\IncidentSeverity;
use App\Enums\IncidentStatus;
use App\Enums\UserStatus;
use App\Features\Incidents\Actions\SubmitIncidentAction;
use App\Features\Students\Actions\CreateStudentAction;
use App\Mail\IncidentOutcomeNotificationMail;
use App\Mail\NewIncidentReportedMail;
use App\Models\IncidentNotificationRecipient;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\NotificationSettings;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RolePermissionSeeder::class);
});

function createAdminUser(string $email = 'care-notify@cvnhs.edu.ph'): User
{
    $admin = User::factory()->create([
        'email' => $email,
        'password' => Hash::make('AdminPass123!'),
        'status' => UserStatus::Active,
    ]);
    $admin->assignRole('admin');

    return $admin;
}

test('unread incident badge increments on submission and clears when admin views the case', function (): void {
    $admin = createAdminUser();
    $studentProfile = app(CreateStudentAction::class)->execute([
        'lrn' => '123456789101',
        'first_name' => 'Liza',
        'last_name' => 'Cruz',
        'email' => 'liza.cruz@example.com',
        'birthday' => '2007-02-10',
    ]);
    $student = $studentProfile->user;

    $incident = app(SubmitIncidentAction::class)->execute($student, [
        'category' => IncidentCategory::WeaponsContraband->value,
        'is_anonymous' => false,
        'occurred_at' => '2026-12-08 09:00:00',
        'location' => 'Main Gate',
        'description' => 'Student spotted carrying a bladed object near the gate.',
    ]);

    // Unread count is 1 before viewing, and severity is very_high
    $this->actingAs($admin)
        ->get(route('admin.incidents.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('adminBadges.unread_incidents', 1)
            ->where('incidents.data.0.severity', IncidentSeverity::VeryHigh->value)
            ->where('incidents.data.0.is_unread', true),
        );

    // Filter by severity=very_high matches, severity=low returns 0
    $this->actingAs($admin)
        ->get(route('admin.incidents.index', ['severity' => IncidentSeverity::VeryHigh->value]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('incidents.data', 1));

    $this->actingAs($admin)
        ->get(route('admin.incidents.index', ['severity' => IncidentSeverity::Low->value]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('incidents.data', 0));

    // Viewing the incident marks viewed_at and exposes non-anonymous reporter_email
    $this->actingAs($admin)
        ->get(route('admin.incidents.show', ['incident' => $incident->reference_code]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('incident.reporter_email', 'liza.cruz@example.com')
            ->where('incident.severity', IncidentSeverity::VeryHigh->value),
        );

    expect($incident->fresh()->viewed_at)->not->toBeNull();

    // Unread badge drops to 0 on next request
    $this->actingAs($admin)
        ->get(route('admin.incidents.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('adminBadges.unread_incidents', 0)
            ->where('incidents.data.0.is_unread', false),
        );
});

test('admin email notifications default OFF, require TO recipient, dispatch TO/CC/BCC, support resend, and auto-disable when last TO removed', function (): void {
    Mail::fake();

    $admin = createAdminUser('care-mail@cvnhs.edu.ph');
    $studentProfile = app(CreateStudentAction::class)->execute([
        'lrn' => '123456789102',
        'first_name' => 'Miguel',
        'last_name' => 'Reyes',
        'email' => 'miguel.reyes@example.com',
        'birthday' => '2007-04-12',
    ]);
    $student = $studentProfile->user;
    $student->forceFill(['must_change_password' => false])->save();

    // Non-admin student cannot access email notification settings
    $this->actingAs($student)
        ->get(route('email-notifications.edit'))
        ->assertForbidden();

    // Default OFF and cannot turn ON without any TO recipient
    expect(NotificationSettings::isIncidentEmailEnabled())->toBeFalse();

    $this->actingAs($admin)
        ->patch(route('email-notifications.toggle'), ['enabled' => true])
        ->assertSessionHasErrors('enabled');

    // Submitting incident while toggle is OFF queues no emails
    $firstIncident = app(SubmitIncidentAction::class)->execute($student, [
        'category' => IncidentCategory::Bullying->value,
        'is_anonymous' => true,
        'occurred_at' => '2026-12-08 09:30:00',
        'location' => 'Canteen',
        'description' => 'Anonymous report submitted while notifications are off.',
    ]);

    Mail::assertNothingQueued();

    // Add TO, CC, and BCC recipients
    $this->actingAs($admin)
        ->post(route('email-notifications.recipients.store'), [
            'email' => 'guidance@cvnhs.edu.ph',
            'type' => 'to',
        ])
        ->assertRedirect();

    $this->actingAs($admin)
        ->post(route('email-notifications.recipients.store'), [
            'email' => 'principal@cvnhs.edu.ph',
            'type' => 'cc',
        ])
        ->assertRedirect();

    $this->actingAs($admin)
        ->post(route('email-notifications.recipients.store'), [
            'email' => 'archive@cvnhs.edu.ph',
            'type' => 'bcc',
        ])
        ->assertRedirect();

    // Now toggle ON succeeds
    $this->actingAs($admin)
        ->patch(route('email-notifications.toggle'), ['enabled' => true])
        ->assertRedirect();

    expect(NotificationSettings::isIncidentEmailEnabled())->toBeTrue();

    // Submitting a new anonymous incident queues NewIncidentReportedMail with TO/CC/BCC and hides reporter identity
    $anonymousIncident = app(SubmitIncidentAction::class)->execute($student, [
        'category' => IncidentCategory::PhysicalViolence->value,
        'is_anonymous' => true,
        'occurred_at' => '2026-12-08 10:00:00',
        'location' => 'Gymnasium',
        'description' => 'Fight broke out behind the bleachers.',
    ]);

    Mail::assertQueued(NewIncidentReportedMail::class, function (NewIncidentReportedMail $mail) use ($anonymousIncident): bool {
        return $mail->incident->is($anonymousIncident)
            && $mail->hasTo('guidance@cvnhs.edu.ph')
            && $mail->hasCc('principal@cvnhs.edu.ph')
            && $mail->hasBcc('archive@cvnhs.edu.ph');
    });

    // Anonymous incident hides reporter_email on admin show page
    $this->actingAs($admin)
        ->get(route('admin.incidents.show', ['incident' => $anonymousIncident->reference_code]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('incident.reporter_email', null)
            ->where('canResendNotification', true),
        );

    // Manual Resend Email works while status is still Filed
    $this->actingAs($admin)
        ->post(route('admin.incidents.resend-notification', ['incident' => $firstIncident->reference_code]))
        ->assertRedirect();

    Mail::assertQueued(NewIncidentReportedMail::class, fn (NewIncidentReportedMail $mail): bool => $mail->incident->is($firstIncident));

    // Deleting the last TO recipient automatically turns notifications OFF
    $toRecipient = IncidentNotificationRecipient::query()->where('type', 'to')->firstOrFail();

    $this->actingAs($admin)
        ->delete(route('email-notifications.recipients.destroy', ['recipient' => $toRecipient->id]))
        ->assertRedirect();

    expect(NotificationSettings::isIncidentEmailEnabled())->toBeFalse();
});

test('dismissing requires dismissal reason and resolving or dismissing emails the reporter', function (): void {
    Mail::fake();

    $admin = createAdminUser('care-outcome@cvnhs.edu.ph');
    $studentProfile = app(CreateStudentAction::class)->execute([
        'lrn' => '123456789103',
        'first_name' => 'Carlo',
        'last_name' => 'Bautista',
        'email' => 'carlo.bautista@example.com',
        'birthday' => '2007-06-18',
    ]);
    $student = $studentProfile->user;

    $dismissedIncident = app(SubmitIncidentAction::class)->execute($student, [
        'category' => IncidentCategory::Theft->value,
        'is_anonymous' => false,
        'occurred_at' => '2026-12-08 08:00:00',
        'location' => 'Room 104',
        'description' => 'Reported missing notebook that was later found.',
    ]);

    // Dismissing without dismissal_reason fails validation
    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $dismissedIncident->reference_code]), [
            'status' => IncidentStatus::Dismissed->value,
        ])
        ->assertSessionHasErrors('dismissal_reason');

    // Dismissing with reason succeeds and queues IncidentOutcomeNotificationMail to reporter
    $this->actingAs($admin)
        ->patch(route('admin.incidents.status', ['incident' => $dismissedIncident->reference_code]), [
            'status' => IncidentStatus::Dismissed->value,
            'dismissal_reason' => 'Duplicate report; item was already returned.',
            'remarks' => 'Please check with your adviser.',
        ])
        ->assertRedirect();

    expect($dismissedIncident->fresh()->dismissal_reason)->toBe('Duplicate report; item was already returned.');

    Mail::assertQueued(IncidentOutcomeNotificationMail::class, function (IncidentOutcomeNotificationMail $mail) use ($dismissedIncident): bool {
        return $mail->incident->is($dismissedIncident)
            && $mail->outcomeStatus === IncidentStatus::Dismissed->value
            && $mail->hasTo('carlo.bautista@example.com');
    });

    // Resolved incident also queues IncidentOutcomeNotificationMail to reporter
    $resolvedIncident = app(SubmitIncidentAction::class)->execute($student, [
        'category' => IncidentCategory::CyberIncident->value,
        'is_anonymous' => false,
        'occurred_at' => '2026-12-08 11:00:00',
        'location' => 'Online',
        'description' => 'Harassing messages received on class group chat.',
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
            'findings' => 'Responsible student counseled and apology issued.',
            'remarks' => 'Thank you for reporting.',
        ])
        ->assertRedirect();

    Mail::assertQueued(IncidentOutcomeNotificationMail::class, function (IncidentOutcomeNotificationMail $mail) use ($resolvedIncident): bool {
        return $mail->incident->is($resolvedIncident)
            && $mail->outcomeStatus === IncidentStatus::Resolved->value
            && $mail->hasTo('carlo.bautista@example.com');
    });
});

test('student CSV import handles optional email addresses and rejects duplicate emails', function (): void {
    $admin = createAdminUser('care-csv-email@cvnhs.edu.ph');

    $csvBody = implode("\n", [
        'LRN,firstname,middle name,lastname,suffix,birthday,email',
        '123456789201,Ana,,Lopez,,2007-05-01,ana.lopez@example.com',
        '123456789202,Ben,,Torres,,2007-05-02,',
        '123456789203,Clara,,Diaz,,2007-05-03,ana.lopez@example.com',
    ]);

    $file = UploadedFile::fake()->createWithContent('students-email.csv', $csvBody);

    $this->actingAs($admin)
        ->post(route('admin.students.import.commit'), ['csv_file' => $file])
        ->assertRedirect(route('admin.students.index'));

    $ana = StudentProfile::query()->where('lrn', '123456789201')->firstOrFail();
    $ben = StudentProfile::query()->where('lrn', '123456789202')->firstOrFail();
    $clara = StudentProfile::query()->where('lrn', '123456789203')->first();

    expect($ana->user->email)->toBe('ana.lopez@example.com');
    expect($ben->user->email)->toBeNull();
    expect($clara)->toBeNull();
});
