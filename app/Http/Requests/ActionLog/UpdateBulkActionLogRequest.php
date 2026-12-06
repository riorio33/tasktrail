<?php

namespace App\Http\Requests\ActionLog;

use Illuminate\Foundation\Http\FormRequest;

class UpdateBulkActionLogRequest extends FormRequest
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
        $fieldRules = ActionLogRequestHelper::rules();

        $bulkRules = collect($fieldRules)
            ->mapWithKeys(function ($rule, $key) {
                if (is_array($rule)) {
                    return ["actionLogs.*.$key" => array_merge(['sometimes'], $rule)];
                } else {
                    return ["actionLogs.*.$key" => "sometimes|$rule"];
                }
            })
            ->toArray();

        // Ensures id is required for each item
        $bulkRules['actionLogs.*.id'] = 'required|int';

        return [
            'actionLogs' => 'required|array',
        ] + $bulkRules;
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
