<?php

namespace App\Http\Requests\Student;

use App\Enums\IncidentCategory;
use App\Enums\Permission;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreIncidentRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->can(Permission::SubmitIncidents->value) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'category' => ['required', 'string', Rule::enum(IncidentCategory::class)],
            'is_anonymous' => ['sometimes', 'boolean'],
            'occurred_at' => ['required', 'date', 'before_or_equal:now'],
            'location' => ['required', 'string', 'min:2', 'max:255'],
            'description' => ['required', 'string', 'min:10', 'max:5000'],
            'evidences' => ['nullable', 'array', 'max:5'],
            'evidences.*' => [
                'file',
                'max:51200',
                'mimetypes:image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain',
            ],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'occurred_at.before_or_equal' => 'The incident date and time cannot be in the future.',
            'evidences.max' => 'You may attach up to 5 supporting files per report.',
            'evidences.*.max' => 'Each supporting file must not exceed 50 MB.',
            'evidences.*.mimetypes' => 'Unsupported file format. Please upload JPG, PNG, WEBP, MP4, WEBM, MOV, PDF, DOCX, or TXT.',
        ];
    }
}
