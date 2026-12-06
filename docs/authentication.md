# Authentication

This project treats `docs/authentication.md` as the local authentication source of truth. When changing authentication behavior, inspect this file before changing guards, login flows, sessions, tokens, account state, MFA, or recovery behavior.

## Project Auth Defaults

Laravel version: 13

Auth stack:

- Breeze: no
- Jetstream: no
- Fortify: yes
- Sanctum: no
- Passport: no
- Custom auth: only app-specific Fortify callbacks and middleware

Main browser guard: `web`

Main API guard: none. Add Sanctum or Passport deliberately before exposing authenticated APIs.

User model: `App\Models\User`

User table: `users`

Login identifier: `email`

Registration enabled: yes

Email verification required: yes

MFA enabled: toggled via `AUTH_TWO_FACTOR_ENABLED` (default `false`; when `true`, required for privileged/admin access and optional for non-privileged accounts)

Remember me enabled: yes for normal browser login; do not rely on it as recent authentication

Password reset enabled: yes

Public API tokens enabled: no

OAuth login enabled: no

SSO enabled: no

Impersonation enabled: no

Tenant or team auth enabled: no

Admin panel protected by MFA: yes when `AUTH_TWO_FACTOR_ENABLED=true`

Sensitive system type:

- finance: no default assumption
- payroll: no default assumption
- HR: no default assumption
- medical: no default assumption
- legal: no default assumption
- school: no default assumption
- ecommerce: no default assumption
- SaaS: possible starter use case; add tenant/team rules before enabling multi-tenant features

## Implementation Rules

- Browser authentication uses Fortify, the `web` guard, database-backed sessions, CSRF protection, and Laravel's password broker.
- New passwords require at least 12 characters with uppercase, lowercase, numbers, and symbols across all environments (plus breached-password checks via `uncompromised()` in production), with live requirement checklists shown on Registration, Password Reset, and Security Settings forms.
- Password login and passkey login both deny inactive, suspended, banned, and deactivated users.
- `email_verified_at` is required for protected app routes because `App\Models\User` implements `MustVerifyEmail`.
- Two-factor authentication (TOTP) is controlled by `AUTH_TWO_FACTOR_ENABLED` in `.env` (default `false`). When disabled, Fortify 2FA routes, Security Settings 2FA UI, and privileged MFA checks are inactive; when enabled, privileged access requires confirmed two-factor authentication.
- Password changes and password resets rotate the `remember_token` and revoke other active database sessions for that user.
- Authentication-sensitive events are recorded in `auth_audit_logs` via `App\Listeners\AuthAuditSubscriber` without storing passwords, reset tokens, MFA codes, recovery codes, plain API tokens, or raw session IDs, and are pruned daily according to `AUTH_AUDIT_RETENTION_DAYS` (default `90`).
- Frontend permissions only hide or show UI. Backend routes, controllers, policies, middleware, and permissions remain the security boundary.
- Add Sanctum or Passport only when authenticated API behavior is required. Token abilities must not replace user permissions.

## Required Tests For Auth Changes

Every auth change should keep or add tests for:

- successful login and logout
- generic failed-login behavior
- login throttling
- inactive, suspended, banned, and deactivated login denial
- unverified user blocking when verification is required
- password reset request and completion
- password change requiring current password and regenerating the session
- sensitive profile changes requiring recent password confirmation
- MFA challenge behavior
- privileged access requiring MFA
- audit records for sensitive authentication events
