<?php

namespace App\Http\Requests\Admin;

use App\Enums\Permission;
use App\Models\StudentProfile;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateStudentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permission::ManageStudents->value) ?? false;
    }

    protected function prepareForValidation(): void
    {
        if ($this->has('email')) {
            $this->merge([
                'email' => strtolower(trim((string) $this->input('email', ''))),
            ]);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var StudentProfile|null $student */
        $student = $this->route('student');
        $ignoreUserId = $student?->user_id;

        return [
            'first_name' => ['required', 'string', 'max:100'],
            'middle_name' => ['nullable', 'string', 'max:100'],
            'last_name' => ['required', 'string', 'max:100', 'regex:/[A-Za-z0-9]/'],
            'suffix' => ['nullable', 'string', 'max:20'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($ignoreUserId),
            ],
            'birthday' => ['required', 'date_format:Y-m-d', 'before:today', 'after_or_equal:1980-01-01'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'last_name.regex' => 'Last name must contain at least one letter or number.',
            'birthday.date_format' => 'Birthday must use yyyy-mm-dd format.',
        ];
    }
}
