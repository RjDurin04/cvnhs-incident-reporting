<?php

namespace App\Http\Requests\Admin;

use App\Enums\Permission;
use App\Features\Students\Services\StudentDefaultPasswordService;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreStudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permission::ManageStudents->value) ?? false;
    }

    protected function prepareForValidation(): void
    {
        if ($this->filled('lrn')) {
            $service = app(StudentDefaultPasswordService::class);
            $this->merge([
                'lrn' => $service->normalizeLrn((string) $this->input('lrn')),
            ]);
        }

        if ($this->has('email')) {
            $email = strtolower(trim((string) $this->input('email', '')));
            $this->merge([
                'email' => $email === '' ? null : $email,
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'lrn' => [
                'required',
                'string',
                'regex:/^\d{12}$/',
                Rule::unique('users', 'lrn'),
                Rule::unique('student_profiles', 'lrn'),
            ],
            'first_name' => ['required', 'string', 'max:100'],
            'middle_name' => ['nullable', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100', 'regex:/[A-Za-z0-9]/'],
            'suffix' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'string', 'email', 'max:255', Rule::unique('users', 'email')],
            'birthday' => ['required', 'date_format:Y-m-d', 'before:today', 'after_or_equal:1980-01-01'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'lrn.regex' => 'LRN must be exactly 12 numeric digits.',
            'last_name.regex' => 'Last name must contain at least one letter or number for default password generation.',
            'birthday.date_format' => 'Birthday must use yyyy-mm-dd format.',
        ];
    }
}
