<?php

namespace Database\Factories;

use App\Services\Demo\DemoOrganisation;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Project>
 */
class ProjectFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $staff = DemoOrganisation::staff();
        $director = fake()->randomElement($staff);
        $manager = fake()->randomElement($staff);

        return [
            'project_code' => fake()->unique()->numerify('########'),
            'project_name' => fake()->words(3, true),
            'director_name' => $director['displayName'],
            'manager_name' => $manager['displayName'],
            'is_live' => fake()->boolean(95),
            'director_email' => $director['mail'],
            'manager_email' => $manager['mail'],
            'client_type' => fake()->randomElement(['Corporate', 'Government', 'Non-Profit', 'Individual']),
            'project_type' => fake()->randomElement(['Consulting', 'Design', 'Research', 'Development']),
            'sector' => fake()->randomElement(['Healthcare', 'Education', 'Finance', 'Technology']),
            'demo' => false,
            'start_date' => fake()->dateTimeBetween('-2 years', 'now')->format('Y-m-d'),
            'group_code' => DemoOrganisation::HOME_GROUP,
        ];
    }
}
