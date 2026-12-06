<?php

namespace App\Http\Requests\ActionLog;

use Illuminate\Foundation\Http\FormRequest;

class StoreActionLogRequest extends FormRequest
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
        return ActionLogRequestHelper::rules();
    }

    public function attributes(): array
    {
        return ActionLogRequestHelper::attributes();
    }
}
