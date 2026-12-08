<?php

use App\Enums\IncidentCategory;
use App\Enums\IncidentStatus;
use App\Enums\UserStatus;
use App\Features\Students\Jobs\ImportStudentsJob;
use App\Features\Students\Services\StudentDefaultPasswordService;
use App\Models\Incident;
use App\Models\StudentProfile;
use App\Models\User;
use App\Support\SecuritySettings;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Queue;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RolePermissionSeeder::class);
});

function adminActor(): User
{
    $admin = User::factory()->create([
        'email' => 'admin@cvnhs.edu.ph',
        'password' => Hash::make('AdminPass123!'),
        'status' => UserStatus::Active,
    ]);
    $admin->assignRole('admin');

    return $admin;
}

test('default student password generator handles standard, multi-word, and accented surnames', function (): void {
    $service = app(StudentDefaultPasswordService::class);

    expect($service->generate('Diaz', '2002-12-25'))->toBe('diaz_20021225');
    expect($service->generate('De La Cruz', '2008-05-14'))->toBe('delacruz_20080514');
    expect($service->generate('Peña', '2007-01-09'))->toBe('pena_20070109');
});

test('admin can create a student account, reset password to default, and toggle active status', function (): void {
    $admin = adminActor();

    $this->actingAs($admin)
        ->post(route('admin.students.store'), [
            'lrn' => '123456789012',
            'first_name' => 'Juan',
            'middle_name' => 'Santos',
            'last_name' => 'Diaz',
            'suffix' => '',
            'birthday' => '2002-12-25',
        ])
        ->assertRedirect(route('admin.students.index'));

    $profile = StudentProfile::query()->where('lrn', '123456789012')->firstOrFail();
    $studentUser = $profile->user;

    expect($studentUser->email)->toBeNull();
    expect($studentUser->must_change_password)->toBeTrue();
    expect(Hash::check('diaz_20021225', $studentUser->password))->toBeTrue();

    // Update password manually then reset via admin
    $studentUser->forceFill([
        'password' => 'CustomStrongPass123!',
        'must_change_password' => false,
    ])->save();

    $this->actingAs($admin)
        ->post(route('admin.students.reset-password', ['student' => $profile->id]))
        ->assertRedirect();

    $studentUser->refresh();
    expect($studentUser->must_change_password)->toBeTrue();
    expect(Hash::check('diaz_20021225', $studentUser->password))->toBeTrue();

    // Toggle inactive
    $this->actingAs($admin)
        ->patch(route('admin.students.status', ['student' => $profile->id]))
        ->assertRedirect();

    expect($studentUser->fresh()->status)->toBe(UserStatus::Inactive);
});

test('admin can preview and bulk import students via CSV with duplicate and validation handling', function (): void {
    $admin = adminActor();

    // Pre-existing LRN
    $this->actingAs($admin)->post(route('admin.students.store'), [
        'lrn' => '111111111111',
        'first_name' => 'Existing',
        'last_name' => 'Student',
        'birthday' => '2005-01-01',
    ]);

    $csvBody = implode("\n", [
        'LRN,firstname,middle name,lastname,suffix,birthday',
        '123456789012,Juan,Santos,Diaz,,2002-12-25',
        '123456789013,Maria,,Dela Cruz,Jr.,2008-05-14',
        '111111111111,Duplicate,,Existing,,2005-01-01',
        '123456789012,DuplicateInCsv,,Repeat,,2004-03-03',
        'BADLRN,Invalid,,Row,,2004-99-99',
    ]);

    $file = UploadedFile::fake()->createWithContent('students.csv', $csvBody);

    // Preview
    $this->actingAs($admin)
        ->post(route('admin.students.import.preview'), ['csv_file' => $file])
        ->assertRedirect(route('admin.students.index'));

    $this->actingAs($admin)
        ->get(route('admin.students.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('importPreview.summary.total', 5)
            ->where('importPreview.summary.valid', 2)
            ->where('importPreview.summary.duplicates', 2)
            ->where('importPreview.summary.invalid', 1),
        );

    // Commit
    $commitFile = UploadedFile::fake()->createWithContent('students.csv', $csvBody);

    $this->actingAs($admin)
        ->post(route('admin.students.import.commit'), ['csv_file' => $commitFile])
        ->assertRedirect(route('admin.students.index'));

    expect(StudentProfile::query()->count())->toBe(3);

    $maria = User::query()->where('lrn', '123456789013')->firstOrFail();
    expect(Hash::check('delacruz_20080514', $maria->password))->toBeTrue();
});

test('admin can download sample CSV template', function (): void {
    $admin = adminActor();

    $response = $this->actingAs($admin)->get(route('admin.students.template'));

    $response->assertOk();
    expect($response->streamedContent())
        ->toContain('LRN,firstname,"middle name",lastname,suffix,birthday,email');
});

test('large CSV imports above synchronous threshold dispatch a queued job', function (): void {
    Queue::fake();
    $admin = adminActor();

    $lines = ['LRN,firstname,middle name,lastname,suffix,birthday'];
    for ($i = 1; $i <= 55; $i++) {
        $lrn = str_pad((string) (200000000000 + $i), 12, '0', STR_PAD_LEFT);
        $lines[] = "{$lrn},Student{$i},,Lastname{$i},,2007-04-10";
    }

    $file = UploadedFile::fake()->createWithContent('large-batch.csv', implode("\n", $lines));

    $this->actingAs($admin)
        ->post(route('admin.students.import.commit'), ['csv_file' => $file])
        ->assertRedirect(route('admin.students.index'));

    Queue::assertPushed(ImportStudentsJob::class, function (ImportStudentsJob $job): bool {
        return count($job->validRows) === 55;
    });
});

test('student names are normalized on single creation and CSV import', function (): void {
    $admin = adminActor();

    $this->actingAs($admin)
        ->post(route('admin.students.store'), [
            'lrn' => '123456789050',
            'first_name' => '  JUAN   CARLOS ',
            'middle_name' => 'santos-reyes',
            'last_name' => 'DE LA CRUZ',
            'suffix' => 'jr',
            'birthday' => '2006-08-19',
        ])
        ->assertRedirect(route('admin.students.index'));

    $profile = StudentProfile::query()->where('lrn', '123456789050')->firstOrFail();

    expect($profile->first_name)->toBe('Juan Carlos');
    expect($profile->middle_name)->toBe('Santos-Reyes');
    expect($profile->last_name)->toBe('De La Cruz');
    expect($profile->suffix)->toBe('Jr.');
    expect($profile->fullName())->toBe('Juan Carlos Santos-Reyes De La Cruz Jr.');
    expect($profile->user->name)->toBe('Juan Carlos Santos-Reyes De La Cruz Jr.');

    $csvBody = implode("\n", [
        'LRN,firstname,middle name,lastname,suffix,birthday',
        '123456789051,MARIA CLARA,o\'connor,diaz,iii,2007-02-11',
    ]);

    $file = UploadedFile::fake()->createWithContent('normalized.csv', $csvBody);

    $this->actingAs($admin)
        ->post(route('admin.students.import.commit'), ['csv_file' => $file])
        ->assertRedirect(route('admin.students.index'));

    $imported = StudentProfile::query()->where('lrn', '123456789051')->firstOrFail();

    expect($imported->first_name)->toBe('Maria Clara');
    expect($imported->middle_name)->toBe("O'Connor");
    expect($imported->last_name)->toBe('Diaz');
    expect($imported->suffix)->toBe('III');
    expect($imported->fullName())->toBe("Maria Clara O'Connor Diaz III");
    expect($imported->user->name)->toBe("Maria Clara O'Connor Diaz III");
});

test('admin can delete a student account while preserving submitted incident reports', function (): void {
    $admin = adminActor();

    $this->actingAs($admin)
        ->post(route('admin.students.store'), [
            'lrn' => '123456789099',
            'first_name' => 'ANA',
            'last_name' => 'REYES',
            'birthday' => '2007-06-15',
        ])
        ->assertRedirect(route('admin.students.index'));

    $profile = StudentProfile::query()->where('lrn', '123456789099')->firstOrFail();
    $studentUserId = $profile->user_id;

    $incident = Incident::query()->create([
        'reference_code' => 'INCIDENT-20261208-TEST01',
        'reporter_id' => $studentUserId,
        'is_anonymous' => false,
        'category' => IncidentCategory::Bullying,
        'status' => IncidentStatus::Submitted,
        'occurred_at' => now()->subDay(),
        'location' => 'Library',
        'description' => 'Sample incident submitted before account deletion.',
    ]);

    // Blocked by default while deletion protection is ON
    $this->actingAs($admin)
        ->get(route('admin.students.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('canDeleteRecords', false));

    $this->actingAs($admin)
        ->delete(route('admin.students.destroy', ['student' => $profile->id]))
        ->assertForbidden();

    expect(StudentProfile::query()->find($profile->id))->not->toBeNull();

    // Allowed when deletion protection is turned OFF
    SecuritySettings::setDeletionProtectionEnabled(false, $admin);

    $this->actingAs($admin)
        ->get(route('admin.students.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->where('canDeleteRecords', true));

    $this->actingAs($admin)
        ->delete(route('admin.students.destroy', ['student' => $profile->id]))
        ->assertRedirect(route('admin.students.index'));

    expect(StudentProfile::query()->find($profile->id))->toBeNull();
    expect(User::query()->find($studentUserId))->toBeNull();
    expect($incident->fresh()?->reporter_id)->toBeNull();

    $this->assertDatabaseHas('auth_audit_logs', [
        'event' => 'student_account_deleted',
        'actor_id' => $admin->id,
        'target_user_id' => $studentUserId,
        'login_identifier' => '123456789099',
        'success' => true,
    ]);
});

test('non-admin student cannot delete another student account', function (): void {
    $admin = adminActor();

    $this->actingAs($admin)->post(route('admin.students.store'), [
        'lrn' => '123456789081',
        'first_name' => 'Student',
        'last_name' => 'One',
        'birthday' => '2007-01-01',
    ]);
    $this->actingAs($admin)->post(route('admin.students.store'), [
        'lrn' => '123456789082',
        'first_name' => 'Student',
        'last_name' => 'Two',
        'birthday' => '2007-01-02',
    ]);

    $studentOne = StudentProfile::query()->where('lrn', '123456789081')->firstOrFail();
    $studentTwo = StudentProfile::query()->where('lrn', '123456789082')->firstOrFail();

    $studentOne->user->forceFill(['must_change_password' => false])->save();

    $this->actingAs($studentOne->user)
        ->delete(route('admin.students.destroy', ['student' => $studentTwo->id]))
        ->assertForbidden();

    expect(StudentProfile::query()->find($studentTwo->id))->not->toBeNull();
});

test('admin can edit student name, email, and birthday with required field validation', function (): void {
    $admin = adminActor();

    $this->actingAs($admin)->post(route('admin.students.store'), [
        'lrn' => '123456789060',
        'first_name' => 'Pedro',
        'last_name' => 'Cruz',
        'birthday' => '2007-03-10',
    ])->assertRedirect(route('admin.students.index'));

    $profile = StudentProfile::query()->where('lrn', '123456789060')->firstOrFail();

    // Missing required fields (first_name, last_name, email, birthday) rejected
    $this->actingAs($admin)
        ->patch(route('admin.students.update', ['student' => $profile->id]), [
            'first_name' => '',
            'last_name' => '',
            'email' => '',
            'birthday' => '',
        ])
        ->assertSessionHasErrors(['first_name', 'last_name', 'email', 'birthday']);

    // Valid edit updates both student profile and user account, normalizing names and email
    $this->actingAs($admin)
        ->patch(route('admin.students.update', ['student' => $profile->id]), [
            'first_name' => '  PEDRO MIGUEL ',
            'middle_name' => 'santos',
            'last_name' => 'DE LA CRUZ',
            'suffix' => 'jr',
            'email' => '  PEDRO.CRUZ@EXAMPLE.COM ',
            'birthday' => '2007-04-15',
        ])
        ->assertRedirect();

    $profile->refresh()->load('user');

    expect($profile->first_name)->toBe('Pedro Miguel');
    expect($profile->middle_name)->toBe('Santos');
    expect($profile->last_name)->toBe('De La Cruz');
    expect($profile->suffix)->toBe('Jr.');
    expect($profile->birthday->format('Y-m-d'))->toBe('2007-04-15');
    expect($profile->user->name)->toBe('Pedro Miguel Santos De La Cruz Jr.');
    expect($profile->user->email)->toBe('pedro.cruz@example.com');

    $this->assertDatabaseHas('auth_audit_logs', [
        'event' => 'student_account_updated',
        'actor_id' => $admin->id,
        'target_user_id' => $profile->user_id,
        'login_identifier' => '123456789060',
        'success' => true,
    ]);

    // Keeping same email succeeds; using admin's email is rejected as duplicate
    $this->actingAs($admin)
        ->patch(route('admin.students.update', ['student' => $profile->id]), [
            'first_name' => 'Pedro Miguel',
            'last_name' => 'De La Cruz',
            'email' => $admin->email,
            'birthday' => '2007-04-15',
        ])
        ->assertSessionHasErrors('email');

    // Non-admin student cannot edit student accounts
    $profile->user->forceFill(['must_change_password' => false])->save();

    $this->actingAs($profile->user)
        ->patch(route('admin.students.update', ['student' => $profile->id]), [
            'first_name' => 'Hacked',
            'last_name' => 'Name',
            'email' => 'hacked@example.com',
            'birthday' => '2007-04-15',
        ])
        ->assertForbidden();
});
