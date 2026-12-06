# Permissions

Roles and permissions are managed by Spatie Laravel Permission.

This starter follows a permission-first rule:

- check permissions for application access and business actions
- use roles only to group permissions or seed default access
- use policies when authorization depends on a specific record
- deny by default when the required permission or policy rule is unclear
- keep frontend visibility aligned with backend permissions, but never rely on frontend checks as security

Seeded roles:

- `admin`

Permissions live in `App\Enums\Permission` and are seeded by `Database\Seeders\RolePermissionSeeder`.

There is no duplicate `users.role` column. Use roles and permissions from Spatie's tables. Assign roles for grouping:

```php
$user->assignRole('admin');
```

Check permissions for access:

```php
if ($user->can(App\Enums\Permission::ViewReports->value)) {
    // ...
}
```

Protect routes with permission middleware:

```php
Route::get('/reports', ReportController::class)
    ->middleware('starter.permission:'.App\Enums\Permission::ViewReports->value);
```

For record-specific actions, put the context rule in a policy:

```php
public function update(User $user, Report $report): bool
{
    return $user->can(App\Enums\Permission::ViewReports->value)
        && $report->account_id === $user->account_id;
}
```

When adding a protected feature:

1. Add or reuse a permission in `App\Enums\Permission`.
2. Seed it through `RolePermissionSeeder`.
3. Protect the backend route, controller, form request, job, export, or download.
4. Add or update a policy when the action touches a specific record.
5. Hide frontend controls with `auth.user.permissions`, matching the backend permission.
6. Add authorization tests for allowed, forbidden, and unauthenticated behavior.
7. Add audit logging for sensitive, destructive, financial, export, role, permission, or security-setting changes.

Avoid role checks for business authorization:

```php
// Avoid this for application access rules.
$user->hasRole('admin');

// Prefer this.
$user->can(App\Enums\Permission::AccessAdmin->value);
```
