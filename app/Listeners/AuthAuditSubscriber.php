<?php

namespace App\Listeners;

use App\Models\User;
use App\Support\AuthAudit;
use Illuminate\Auth\Events\Failed as LoginFailed;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Auth\Events\PasswordResetLinkSent;
use Illuminate\Auth\Events\Registered;
use Illuminate\Auth\Events\Verified;
use Illuminate\Events\Dispatcher;
use Illuminate\Support\Str;
use Laravel\Fortify\Events\RecoveryCodeReplaced;
use Laravel\Fortify\Events\RecoveryCodesGenerated;
use Laravel\Fortify\Events\TwoFactorAuthenticationChallenged;
use Laravel\Fortify\Events\TwoFactorAuthenticationConfirmed;
use Laravel\Fortify\Events\TwoFactorAuthenticationDisabled;
use Laravel\Fortify\Events\TwoFactorAuthenticationEnabled;
use Laravel\Fortify\Events\TwoFactorAuthenticationFailed;
use Laravel\Fortify\Events\ValidTwoFactorAuthenticationCodeProvided;
use Laravel\Fortify\Fortify;
use Laravel\Passkeys\Events\PasskeyDeleted;
use Laravel\Passkeys\Events\PasskeyRegistered;
use Laravel\Passkeys\Events\PasskeyVerified;

class AuthAuditSubscriber
{
    public function onLogin(Login $event): void
    {
        AuthAudit::record('login_success', [
            'actor' => $event->user,
            'target' => $event->user,
            'guard' => $event->guard,
            'success' => true,
        ]);
    }

    public function onLoginFailed(LoginFailed $event): void
    {
        $request = request();
        $identifier = $request->input('lrn')
            ?: ($event->credentials[Fortify::username()] ?? $event->credentials['email'] ?? null);
        $normalizedLrn = is_string($identifier) ? preg_replace('/[\s-]+/', '', trim($identifier)) : null;
        $target = $event->user ?? (
            is_string($identifier)
                ? (str_contains($identifier, '@')
                    ? User::query()->where(Fortify::username(), Str::lower(trim($identifier)))->first()
                    : User::query()->where('lrn', $normalizedLrn)->first())
                : null
        );

        AuthAudit::record('login_failure', [
            'target' => $target ?? $request->attributes->get('auth.failure_target_user_id'),
            'login_identifier' => $identifier,
            'guard' => $event->guard,
            'success' => false,
            'failure_reason_code' => $request->attributes->get(
                'auth.failure_reason_code',
                $target instanceof User && ! $target->isActive() ? 'account_not_active' : 'invalid_credentials',
            ),
        ]);
    }

    public function onLockout(Lockout $event): void
    {
        AuthAudit::record('login_lockout', [
            'request' => $event->request,
            'login_identifier' => $event->request->input(Fortify::username()),
            'success' => false,
            'failure_reason_code' => 'rate_limited',
        ]);
    }

    public function onLogout(Logout $event): void
    {
        AuthAudit::record('logout', [
            'actor' => $event->user,
            'target' => $event->user,
            'guard' => $event->guard,
            'success' => true,
        ]);
    }

    public function onRegistered(Registered $event): void
    {
        AuthAudit::record('registration_completed', [
            'actor' => $event->user,
            'target' => $event->user,
            'success' => true,
        ]);
    }

    public function onPasswordResetLinkSent(PasswordResetLinkSent $event): void
    {
        AuthAudit::record('password_reset_requested', [
            'target' => $event->user,
            'login_identifier' => $event->user->getEmailForPasswordReset(),
            'success' => true,
        ]);
    }

    public function onPasswordReset(PasswordReset $event): void
    {
        AuthAudit::record('password_reset_completed', [
            'actor' => $event->user,
            'target' => $event->user,
            'success' => true,
        ]);
    }

    public function onVerified(Verified $event): void
    {
        AuthAudit::record('email_verified', [
            'actor' => $event->user,
            'target' => $event->user,
            'success' => true,
        ]);
    }

    public function onTwoFactorChallenged(TwoFactorAuthenticationChallenged $event): void
    {
        AuthAudit::record('mfa_challenge_started', [
            'target' => $event->user,
            'success' => true,
            'mfa_required' => true,
        ]);
    }

    public function onTwoFactorPassed(ValidTwoFactorAuthenticationCodeProvided $event): void
    {
        AuthAudit::record('mfa_challenge_passed', [
            'actor' => $event->user,
            'target' => $event->user,
            'success' => true,
            'mfa_required' => true,
            'mfa_passed' => true,
        ]);
    }

    public function onTwoFactorFailed(TwoFactorAuthenticationFailed $event): void
    {
        AuthAudit::record('mfa_challenge_failed', [
            'target' => $event->user,
            'success' => false,
            'failure_reason_code' => 'mfa_failed',
            'mfa_required' => true,
            'mfa_passed' => false,
        ]);
    }

    public function onTwoFactorEnabled(TwoFactorAuthenticationEnabled $event): void
    {
        AuthAudit::record('mfa_enabled', [
            'actor' => $event->user,
            'target' => $event->user,
            'success' => true,
        ]);
    }

    public function onTwoFactorConfirmed(TwoFactorAuthenticationConfirmed $event): void
    {
        AuthAudit::record('mfa_confirmed', [
            'actor' => $event->user,
            'target' => $event->user,
            'success' => true,
            'mfa_passed' => true,
        ]);
    }

    public function onTwoFactorDisabled(TwoFactorAuthenticationDisabled $event): void
    {
        AuthAudit::record('mfa_disabled', [
            'actor' => $event->user,
            'target' => $event->user,
            'success' => true,
        ]);
    }

    public function onRecoveryCodesGenerated(RecoveryCodesGenerated $event): void
    {
        AuthAudit::record('mfa_recovery_codes_generated', [
            'actor' => $event->user,
            'target' => $event->user,
            'success' => true,
        ]);
    }

    public function onRecoveryCodeReplaced(RecoveryCodeReplaced $event): void
    {
        AuthAudit::record('mfa_recovery_code_used', [
            'actor' => $event->user,
            'target' => $event->user,
            'success' => true,
            'mfa_required' => true,
            'mfa_passed' => true,
        ]);
    }

    public function onPasskeyVerified(PasskeyVerified $event): void
    {
        AuthAudit::record('passkey_verified', [
            'actor' => $event->user,
            'target' => $event->user,
            'success' => true,
        ]);
    }

    public function onPasskeyRegistered(PasskeyRegistered $event): void
    {
        AuthAudit::record('passkey_registered', [
            'actor' => $event->user,
            'target' => $event->user,
            'success' => true,
        ]);
    }

    public function onPasskeyDeleted(PasskeyDeleted $event): void
    {
        AuthAudit::record('passkey_deleted', [
            'actor' => $event->user,
            'target' => $event->user,
            'success' => true,
        ]);
    }

    /**
     * @return array<class-string, string>
     */
    public function subscribe(Dispatcher $events): array
    {
        return [
            Login::class => 'onLogin',
            LoginFailed::class => 'onLoginFailed',
            Lockout::class => 'onLockout',
            Logout::class => 'onLogout',
            Registered::class => 'onRegistered',
            PasswordResetLinkSent::class => 'onPasswordResetLinkSent',
            PasswordReset::class => 'onPasswordReset',
            Verified::class => 'onVerified',
            TwoFactorAuthenticationChallenged::class => 'onTwoFactorChallenged',
            ValidTwoFactorAuthenticationCodeProvided::class => 'onTwoFactorPassed',
            TwoFactorAuthenticationFailed::class => 'onTwoFactorFailed',
            TwoFactorAuthenticationEnabled::class => 'onTwoFactorEnabled',
            TwoFactorAuthenticationConfirmed::class => 'onTwoFactorConfirmed',
            TwoFactorAuthenticationDisabled::class => 'onTwoFactorDisabled',
            RecoveryCodesGenerated::class => 'onRecoveryCodesGenerated',
            RecoveryCodeReplaced::class => 'onRecoveryCodeReplaced',
            PasskeyVerified::class => 'onPasskeyVerified',
            PasskeyRegistered::class => 'onPasskeyRegistered',
            PasskeyDeleted::class => 'onPasskeyDeleted',
        ];
    }
}
