<?php

namespace App\Http\Requests\Auth;

use Laravel\Fortify\Fortify;
use Laravel\Fortify\Http\Requests\LoginRequest as FortifyLoginRequest;

class LoginRequest extends FortifyLoginRequest
{
    protected function prepareForValidation(): void
    {
        $usernameField = Fortify::username();

        if ($this->filled('lrn') && ! $this->filled($usernameField)) {
            $this->merge([
                $usernameField => trim((string) $this->input('lrn')),
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            ...parent::rules(),
            'portal' => ['nullable', 'string', 'in:student,admin'],
            'lrn' => ['nullable', 'string', 'max:20'],
        ];
    }
}
