<?php

namespace Database\Seeders;

use App\Enums\Permission as PermissionEnum;
use Illuminate\Database\Seeder;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        app(PermissionRegistrar::class)->forgetCachedPermissions();

        $permissions = collect(PermissionEnum::cases())
            ->mapWithKeys(fn (PermissionEnum $permission): array => [
                $permission->value => Permission::findOrCreate($permission->value, 'web'),
            ]);

        $admin = Role::findOrCreate('admin', 'web');
        $admin->syncPermissions([
            $permissions[PermissionEnum::AccessAdmin->value],
            $permissions[PermissionEnum::ViewUsers->value],
            $permissions[PermissionEnum::ManageUsers->value],
            $permissions[PermissionEnum::ViewReports->value],
            $permissions[PermissionEnum::ManageSettings->value],
            $permissions[PermissionEnum::ManageIncidents->value],
            $permissions[PermissionEnum::ExportIncidents->value],
            $permissions[PermissionEnum::ManageStudents->value],
        ]);

        $student = Role::findOrCreate('student', 'web');
        $student->syncPermissions([
            $permissions[PermissionEnum::SubmitIncidents->value],
            $permissions[PermissionEnum::ViewOwnIncidents->value],
        ]);
    }
}
