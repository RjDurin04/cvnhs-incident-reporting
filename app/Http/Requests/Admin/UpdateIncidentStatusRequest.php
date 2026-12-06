<?php

namespace App\Http\Requests\Admin;

use App\Enums\IncidentStatus;
use App\Enums\Permission;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateIncidentStatusRequest extends FormRequest
{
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
            'remarks' => ['nullable', 'string', 'max:1000'],
        ];
    }
}
