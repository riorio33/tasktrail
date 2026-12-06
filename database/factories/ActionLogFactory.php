<?php

namespace Database\Factories;

use App\Models\ProjectDiscipline;
use App\Models\Project;
use App\Models\Stage;
use App\Models\TaskLevel;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\ActionLog>
 */
class ActionLogFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $project = Project::query()->inRandomOrder()->first();

        return [
            'action' => $this->faker->sentence,
            'project_code' => $project->project_code,
            'stage_id' => Stage::query()
                ->where('project_code', $project->project_code)
                ->inRandomOrder()
                ->value('id'),
            'tasklevel_id' => TaskLevel::query()
                ->where('project_code', $project->project_code)
                ->inRandomOrder()
                ->value('id'),
            'discipline_id' => ProjectDiscipline::query()
                ->where('project_code', $project->project_code)
                ->inRandomOrder()
                ->value('discipline_id'),
            'priority' => $this->faker->randomElement(['Low', 'Medium', 'High']),
            'completed' => $this->faker->boolean,
            'comment' => $this->faker->paragraph,
            'assignee_id' => null,
            'status_id' => 1,
            'checker_id' => null,
        ];
    }
}
