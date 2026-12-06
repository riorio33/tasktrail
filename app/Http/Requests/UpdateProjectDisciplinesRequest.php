<?php

namespace App\Http\Requests;

use App\Models\ActionLog;
use Illuminate\Foundation\Http\FormRequest;
use Closure;

class UpdateProjectDisciplinesRequest extends FormRequest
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
        $existing = $this->project->projectDisciplines()->get();
        return [
            'projectDisciplines' =>
            function (string $attribute, array $value, Closure $fail) use ($existing) {
                $incoming = array_column($value, 'discipline_id');
                $errors = [];
                foreach ($existing as $discipline) {
                    if (!in_array($discipline->discipline_id, $incoming)) {
                        $actionLogs = ActionLog::where('project_code', $this->project->project_code)
                            ->where('discipline_id', $discipline->discipline_id);
                        if ($actionLogs->exists()) {
                            $errors[] = $discipline->discipline["title"];
                        }
                    }
                }

                if(!empty($errors)){
                    $titles = implode(', ', $errors);
                    $fail("Cannot remove the following discipline(s) because they have tasks associated with them: {$titles}. Please remove or reassign these tasks and try again.");
            }
        }];
    }
}
