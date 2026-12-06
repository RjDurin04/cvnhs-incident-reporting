<?php

namespace App\Http\Controllers\Student;

use App\Actions\Shared\RevokeOtherUserSessions;
use App\Http\Controllers\Controller;
use App\Http\Requests\Student\UpdateInitialPasswordRequest;
use App\Support\AuthAudit;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Inertia\Inertia;
use Inertia\Response;

class InitialPasswordController extends Controller
{
    public function edit(Request $request): Response|RedirectResponse
    {
        if (! $request->user()?->must_change_password) {
            return redirect()->route('dashboard');
        }

        return Inertia::render('student/password-setup', [
            'passwordRules' => Password::defaults()->toPasswordRulesString(),
        ]);
    }

    public function update(
        UpdateInitialPasswordRequest $request,
        RevokeOtherUserSessions $revokeOtherUserSessions,
    ): RedirectResponse {
        $user = $request->user();

        $user->forceFill([
            'password' => $request->validated('password'),
            'must_change_password' => false,
            'password_changed_at' => now(),
            'remember_token' => Str::random(60),
        ])->save();

        $revokeOtherUserSessions($user, $request->session()->getId());

        AuthAudit::record('initial_password_completed', [
            'actor' => $user,
            'target' => $user,
            'request' => $request,
            'success' => true,
        ]);

        Inertia::flash('toast', [
            'type' => 'success',
            'message' => 'Your password has been updated. You can now submit incident reports.',
        ]);

        return redirect()->route('incidents.create');
    }
}
