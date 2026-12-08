<?php

namespace App\Http\Requests\Admin;

use App\Enums\IncidentStatus;
use App\Enums\Permission;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Validator;

class UpdateIncidentStatusRequest extends FormRequest
{
    public const MAX_COMBINED_DOCUMENT_BYTES = 52_428_800; // 50 MB total

    public function authorize(): bool
    {
        return $this->user()?->can(Permission::ManageIncidents->value) ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'status' => ['required', 'string', Rule::enum(IncidentStatus::class)],
            'findings' => [
                Rule::requiredIf(fn (): bool => $this->input('status') === IncidentStatus::Resolved->value),
                'nullable',
                'string',
                'max:5000',
            ],
            'dismissal_reason' => [
                Rule::requiredIf(fn (): bool => $this->input('status') === IncidentStatus::Dismissed->value),
                'nullable',
                'string',
                'max:2000',
            ],
            'remarks' => ['nullable', 'string', 'max:1000'],
            'documents' => ['nullable', 'array', 'max:5'],
            'documents.*' => [
                'file',
                'max:51200',
                'mimetypes:image/jpeg,image/png,image/webp,video/mp4,video/webm,video/quicktime,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain',
            ],
        ];
    }

    /**
     * @return array<int, callable(Validator): void>
     */
    public function after(): array
    {
        return [
            function (Validator $validator): void {
                $files = $this->file('documents', []);

                if (! is_array($files) || $files === []) {
                    return;
                }

                $totalBytes = 0;

                foreach ($files as $file) {
                    if ($file instanceof UploadedFile) {
                        $totalBytes += (int) $file->getSize();
                    }
                }

                if ($totalBytes > self::MAX_COMBINED_DOCUMENT_BYTES) {
                    $validator->errors()->add(
                        'documents',
                        'Combined investigation documents must not exceed 50 MB.',
                    );
                }
            },
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'documents.max' => 'You may attach up to 5 investigation documents.',
            'documents.*.max' => 'Each investigation document must not exceed 50 MB.',
            'documents.*.mimetypes' => 'Unsupported file format. Please upload JPG, PNG, WEBP, MP4, WEBM, MOV, PDF, DOCX, or TXT.',
        ];
    }
}
