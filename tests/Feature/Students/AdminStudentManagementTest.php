<?php

use App\Enums\UserStatus;
use App\Features\Students\Jobs\ImportStudentsJob;
use App\Features\Students\Services\StudentDefaultPasswordService;
use App\Models\StudentProfile;
use App\Models\User;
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
        ->toContain('LRN,firstname,"middle name",lastname,suffix,birthday');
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
