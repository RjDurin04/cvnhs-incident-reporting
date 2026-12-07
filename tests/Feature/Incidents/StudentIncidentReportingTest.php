<?php

use App\Enums\IncidentCategory;
use App\Enums\IncidentStatus;
use App\Enums\UserStatus;
use App\Features\Students\Actions\CreateStudentAction;
use App\Models\Incident;
use App\Models\User;
use Database\Seeders\RolePermissionSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;

uses(RefreshDatabase::class);

beforeEach(function (): void {
    $this->seed(RolePermissionSeeder::class);
    Storage::fake('local');
});

function createActiveStudent(string $lrn = '123456789012', string $lastName = 'Diaz'): User
{
    $profile = app(CreateStudentAction::class)->execute([
        'lrn' => $lrn,
        'first_name' => 'Juan',
        'middle_name' => 'Santos',
        'last_name' => $lastName,
        'suffix' => null,
        'birthday' => '2006-05-10',
    ]);

    $profile->user->forceFill(['must_change_password' => false])->save();

    return $profile->user->fresh();
}

function createCareCenterAdmin(): User
{
    $admin = User::factory()->create([
        'email' => 'admin@cvnhs.edu.ph',
        'password' => Hash::make('AdminPass123!'),
        'status' => UserStatus::Active,
    ]);
    $admin->assignRole('admin');

    return $admin;
}

test('student can submit a named incident with image evidence stored on private disk', function (): void {
    $student = createActiveStudent();
    $photo = UploadedFile::fake()->createWithContent(
        'bruise-evidence.png',
        base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='),
    );

    $response = $this->actingAs($student)->post(route('incidents.store'), [
        'category' => IncidentCategory::Bullying->value,
        'is_anonymous' => false,
        'occurred_at' => now()->subHour()->format('Y-m-d H:i:s'),
        'location' => 'Grade 10 Building Hallway',
        'description' => 'Repeated verbal harassment and threats near the stairwell.',
        'evidences' => [$photo],
    ]);

    $incident = Incident::query()->firstOrFail();

    $response->assertRedirect(route('incidents.show', ['incident' => $incident->reference_code]));

    expect($incident->reference_code)->toMatch('/^INCIDENT-\d{12}-[A-Z0-9]{6}$/');
    expect($incident->status)->toBe(IncidentStatus::Submitted);
    expect($incident->is_anonymous)->toBeFalse();
    expect($incident->evidences)->toHaveCount(1);

    $evidence = $incident->evidences->first();
    expect($evidence->disk)->toBe('local');
    Storage::disk('local')->assertExists($evidence->path);

    // Owning student can download their own evidence
    $this->actingAs($student)
        ->get(route('incidents.evidence.show', [
            'incident' => $incident->reference_code,
            'evidence' => $evidence->id,
        ]))
        ->assertOk()
        ->assertHeader('X-Content-Type-Options', 'nosniff');
});

test('anonymous incident protects student identity from Care Center views and search queries', function (): void {
    $student = createActiveStudent('999888777666', 'Reyes');
    $admin = createCareCenterAdmin();

    $this->actingAs($student)->post(route('incidents.store'), [
        'category' => IncidentCategory::CyberIncident->value,
        'is_anonymous' => true,
        'occurred_at' => now()->subHours(2)->format('Y-m-d H:i:s'),
        'location' => 'Group Chat / Social Media',
        'description' => 'Anonymous report about cyberbullying messages sent to classmates.',
    ])->assertRedirect();

    $incident = Incident::query()->firstOrFail();
    expect($incident->is_anonymous)->toBeTrue();

    // Student can still see it in My Reports
    $this->actingAs($student)
        ->get(route('incidents.index'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->has('incidents.data', 1)
            ->where('incidents.data.0.reference_code', $incident->reference_code),
        );

    // Care Center detail view must redact reporter identity
    $this->actingAs($admin)
        ->get(route('admin.incidents.show', ['incident' => $incident->reference_code]))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->where('incident.is_anonymous', true)
            ->where('incident.reporter_display_name', 'Anonymous Student')
            ->where('incident.reporter_lrn', null),
        );

    // Searching by student LRN or surname must NOT match anonymous reports
    $this->actingAs($admin)
        ->get(route('admin.incidents.index', ['search' => '999888777666']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('incidents.data', 0));

    $this->actingAs($admin)
        ->get(route('admin.incidents.index', ['search' => 'Reyes']))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->has('incidents.data', 0));
});

test('disallowed evidence types such as SVG or PHP scripts are rejected', function (): void {
    $student = createActiveStudent();
    $svg = UploadedFile::fake()->createWithContent(
        'malicious.svg',
        '<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>',
    );

    $this->actingAs($student)
        ->post(route('incidents.store'), [
            'category' => IncidentCategory::Vandalism->value,
            'is_anonymous' => false,
            'occurred_at' => now()->subMinutes(30)->format('Y-m-d H:i:s'),
            'location' => 'Library',
            'description' => 'Desk surfaces were defaced during lunch break.',
            'evidences' => [$svg],
        ])
        ->assertSessionHasErrors('evidences.0');

    expect(Incident::query()->count())->toBe(0);
});

test('student cannot view another student incident or access Care Center admin routes', function (): void {
    $studentA = createActiveStudent('111111111111', 'Cruz');
    $studentB = createActiveStudent('222222222222', 'Santos');

    $this->actingAs($studentA)->post(route('incidents.store'), [
        'category' => IncidentCategory::Theft->value,
        'is_anonymous' => false,
        'occurred_at' => now()->subHour()->format('Y-m-d H:i:s'),
        'location' => 'Gymnasium Locker Area',
        'description' => 'Wallet and ID went missing during PE class.',
    ]);

    $incident = Incident::query()->firstOrFail();

    $this->actingAs($studentB)
        ->get(route('incidents.show', ['incident' => $incident->reference_code]))
        ->assertForbidden();

    $this->actingAs($studentB)
        ->get(route('admin.dashboard'))
        ->assertForbidden();

    $this->actingAs($studentB)
        ->get(route('admin.incidents.index'))
        ->assertForbidden();

    $this->actingAs($studentB)
        ->get(route('admin.incidents.export'))
        ->assertForbidden();

    $this->actingAs($studentB)
        ->get(route('admin.students.index'))
        ->assertForbidden();
});
