<?php

namespace Database\Seeders;

use App\Enums\UserStatus;
use App\Features\Students\Actions\CreateStudentAction;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->updateOrCreate(
            ['email' => 'admin@example.com'],
            [
                'name' => 'Care Center Admin',
                'password' => Hash::make('password'),
                'email_verified_at' => now(),
                'status' => UserStatus::Active,
                'must_change_password' => false,
            ],
        );

        $admin->syncRoles(['admin']);

        if (! User::query()->where('lrn', '123456789012')->exists()) {
            app(CreateStudentAction::class)->execute([
                'lrn' => '123456789012',
                'first_name' => 'Juan',
                'middle_name' => 'Santos',
                'last_name' => 'Diaz',
                'suffix' => null,
                'birthday' => '2002-12-25',
            ], $admin, recordAudit: false);
        }
    }
}
