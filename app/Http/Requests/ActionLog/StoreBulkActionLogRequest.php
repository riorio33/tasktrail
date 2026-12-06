<?php

namespace App\Http\Requests\ActionLog;

use Illuminate\Foundation\Http\FormRequest;

class StoreBulkActionLogRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'actionLogs' => 'required|array',
        ] + collect(ActionLogRequestHelper::rules())
            ->mapWithKeys(fn ($rule, $key) => [
                "actionLogs.*.$key" => $rule,
            ])
            ->toArray();
    }

    public function attributes(): array
    {
        return collect(ActionLogRequestHelper::attributes())
            ->mapWithKeys(fn ($label, $key) => [
                "actionLogs.*.$key" => $label,
            ])
            ->toArray();
    }
}
