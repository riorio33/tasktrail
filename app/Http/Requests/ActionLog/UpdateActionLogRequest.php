<?php

namespace App\Http\Requests\ActionLog;

use Illuminate\Foundation\Http\FormRequest;

class UpdateActionLogRequest extends FormRequest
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

        $rules = array_map(function ($rule) {
            if (is_array($rule)) {
                return array_merge(['sometimes'], $rule);
            } else {
                return 'sometimes|'.$rule;
            }
        }, $fieldRules);

        $fieldRules['id'] = 'required|string';

        return $rules;
    }

    public function attributes(): array
    {
        return ActionLogRequestHelper::attributes();
    }
}
