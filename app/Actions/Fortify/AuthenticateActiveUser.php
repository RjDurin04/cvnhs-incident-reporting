<?php

namespace App\Actions\Fortify;

use App\Enums\Permission;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Laravel\Fortify\Fortify;

class AuthenticateActiveUser
{
    public function __invoke(Request $request): ?User
    {
        $guard = Auth::guard(config('fortify.guard', config('auth.defaults.guard')));
        $provider = $guard->getProvider();
        $portal = $request->input('portal');
        $rawIdentifier = trim((string) ($request->input('lrn') ?: $request->input(Fortify::username())));

        if ($rawIdentifier === '') {
            return null;
        }

        $user = $this->resolveUser($portal, $rawIdentifier);

        if (! $user instanceof User || ! $provider->validateCredentials($user, ['password' => (string) $request->password])) {
            return null;
        }

        if ($portal === 'admin' && ! $user->can(Permission::AccessAdmin->value)) {
            $request->attributes->set('auth.failure_reason_code', 'unauthorized_portal');
            $request->attributes->set('auth.failure_target_user_id', $user->getKey());

            return null;
        }

        if ($portal === 'student' && $user->can(Permission::AccessAdmin->value)) {
            $request->attributes->set('auth.failure_reason_code', 'unauthorized_portal');
            $request->attributes->set('auth.failure_target_user_id', $user->getKey());

            return null;
        }

        if (config('hashing.rehash_on_login', true) && method_exists($provider, 'rehashPasswordIfRequired')) {
            $provider->rehashPasswordIfRequired($user, ['password' => (string) $request->password]);
        }

        if (! $user->isActive()) {
            $request->attributes->set('auth.failure_reason_code', 'account_not_active');
            $request->attributes->set('auth.failure_target_user_id', $user->getKey());

            return null;
        }

        return $user;
    }

    private function resolveUser(?string $portal, string $identifier): ?User
    {
        $normalizedLrn = preg_replace('/[\s-]+/', '', $identifier) ?? $identifier;
        $normalizedEmail = Str::lower($identifier);

        if ($portal === 'admin') {
            return User::query()->where('email', $normalizedEmail)->first();
        }

        if ($portal === 'student') {
            return User::query()->where('lrn', $normalizedLrn)->first();
        }

        if (str_contains($identifier, '@')) {
            return User::query()->where('email', $normalizedEmail)->first();
        }

        return User::query()
            ->where('lrn', $normalizedLrn)
            ->orWhere('email', $normalizedEmail)
            ->first();
    }
}
