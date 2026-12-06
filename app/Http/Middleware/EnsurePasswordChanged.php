<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsurePasswordChanged
{
    /**
     * @param  Closure(Request): Response  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user instanceof User && $user->must_change_password) {
            if ($request->routeIs('student.password.*') || $request->routeIs('logout')) {
                return $next($request);
            }

            if ($request->expectsJson()) {
                abort(403, 'You must change your default password before continuing.');
            }

            return redirect()->route('student.password.setup');
        }

        return $next($request);
    }
}
