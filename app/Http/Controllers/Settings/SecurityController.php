<?php

namespace App\Http\Controllers\Settings;

use App\Actions\Shared\RevokeOtherUserSessions;
use App\Enums\Permission;
use App\Http\Controllers\Controller;
use App\Http\Requests\Settings\PasswordUpdateRequest;
use App\Http\Requests\Settings\TwoFactorAuthenticationRequest;
use App\Support\AuthAudit;
use App\Support\SecuritySettings;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;
use Laravel\Fortify\Features;

class SecurityController extends Controller
{
    /**
     * Show the user's security settings page.
     */
    public function edit(TwoFactorAuthenticationRequest $request): Response
    {
        $canManageDeletionProtection = $request->user()->can(Permission::AccessAdmin->value);

        $props = [
            'canManageTwoFactor' => Features::canManageTwoFactorAuthentication(),
            'canManagePasskeys' => Features::canManagePasskeys(),
            'canManageDeletionProtection' => $canManageDeletionProtection,
            'deletionProtectionEnabled' => $canManageDeletionProtection
                ? SecuritySettings::isDeletionProtectionEnabled()
                : true,
            'passkeys' => Features::canManagePasskeys()
                ? $request->user()
                    ->passkeys()
                    ->select(['id', 'name', 'credential', 'created_at', 'last_used_at'])
                    ->latest()
                    ->get()
                    ->map(fn ($passkey) => [
                        'id' => $passkey->id,
                        'name' => $passkey->name,
                        'authenticator' => $passkey->authenticator,
                        'created_at_diff' => $passkey->created_at->diffForHumans(),
                        'last_used_at_diff' => $passkey->last_used_at?->diffForHumans(),
                    ])
                    ->values()
                    ->all()
                : [],
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ];

        if (Features::canManageTwoFactorAuthentication()) {
            $request->ensureStateIsValid();

            $props['twoFactorEnabled'] = $request->user()->hasEnabledTwoFactorAuthentication();
            $props['requiresConfirmation'] = Features::optionEnabled(Features::twoFactorAuthentication(), 'confirm');
        }

        return Inertia::render('settings/security', $props);
    }

    /**
     * Update the user's password.
     */
    public function update(
        PasswordUpdateRequest $request,
        RevokeOtherUserSessions $revokeOtherUserSessions,
    ): RedirectResponse {
        $user = $request->user();

        $user->update([
            'password' => $request->password,
        ]);

        $request->session()->regenerate();
        $request->session()->put([
            'password_hash_'.Auth::getDefaultDriver() => $user->getAuthPassword(),
        ]);

        $revokeOtherUserSessions($user, $request->session()->getId());

        AuthAudit::record('password_changed', [
            'actor' => $user,
            'target' => $user,
            'success' => true,
        ]);

        Inertia::flash('toast', ['type' => 'success', 'message' => __('Password updated.')]);

        return back();
    }

    /**
     * Toggle admin deletion protection for student accounts and incident reports.
     */
    public function updateDeletionProtection(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'enabled' => ['required', 'boolean'],
        ]);

        $enabled = (bool) $validated['enabled'];

        SecuritySettings::setDeletionProtectionEnabled($enabled, $request->user());

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => $enabled
                ? 'Deletion protection enabled. Student accounts and incident reports cannot be deleted.'
                : 'Deletion protection disabled. Admins can now delete student accounts and incident reports.',
        ]);

        return back();
    }
}
