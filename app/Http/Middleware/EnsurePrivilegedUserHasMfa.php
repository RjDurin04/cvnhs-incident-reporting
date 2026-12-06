<?php

namespace App\Http\Middleware;

use App\Enums\Permission;
use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Laravel\Fortify\Features;
use Symfony\Component\HttpFoundation\Response;

class EnsurePrivilegedUserHasMfa
{
    private const PRIVILEGED_PERMISSIONS = [
        Permission::AccessAdmin->value,
        Permission::ManageUsers->value,
        Permission::ManageSettings->value,
    ];

    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        if (! Features::enabled(Features::twoFactorAuthentication())) {
            return $next($request);
        }

        $user = $request->user();

        if (! $user instanceof User || ! $this->requiresMfa($user)) {
            return $next($request);
        }

        if ($user->hasEnabledTwoFactorAuthentication()) {
            return $next($request);
        }

        $message = 'Two-factor authentication is required for this area.';

        if ($request->expectsJson()) {
            abort(403, $message);
        }

        Inertia::flash('toast', ['type' => 'warning', 'message' => __($message)]);

        return redirect()
            ->route('security.edit')
            ->withErrors(['two_factor' => $message]);
    }

    private function requiresMfa(User $user): bool
    {
        foreach (self::PRIVILEGED_PERMISSIONS as $permission) {
            if ($user->can($permission)) {
                return true;
            }
        }

        return false;
    }
}
