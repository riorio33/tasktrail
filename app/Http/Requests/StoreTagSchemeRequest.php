<?php

namespace App\Http\Requests;

use App\Models\TagScheme;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Validator;

class StoreTagSchemeRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return Auth::user()->can('create', [TagScheme::class, $this->discipline]);
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules()
    {
        return [
            '*' => 'required|array',
            '*.name' => 'required|string|min:1',
            '*.other_allowed' => 'nullable|string|in:on',
            '*.options' => ['required', 'array', function ($attribute, $value, $fail) {
                $this->validateNestedOptions($attribute, $value, $fail);
            }],
        ];
    }

    public function validateNestedOptions($attribute, $options, $fail)
    {
        // Setup data for validation
        $data = ['options' => $options];

        // Define rules using Laravel's validation syntax
        $rules = [
            'options' => 'required|array',
            'options.*.name' => 'required|string|min:1|distinct',
        ];

        // Create and run the validator
        $validator = Validator::make($data, $rules);

        // Report any validation errors
        if ($validator->fails()) {
            foreach ($validator->errors()->messages() as $key => $messages) {
                $errorKey = str_replace('options.', '', $key);
                foreach ($messages as $message) {
                    $fail("{$attribute}.{$errorKey}: {$message}");
                }
            }
        }

        // Recursively validate nested options
        foreach ($options as $key => $option) {
            if (isset($option['options']) && is_array($option['options'])) {
                $this->validateNestedOptions("{$attribute}.{$key}.options", $option['options'], $fail);
            }
        }
    }
}
