<?php

namespace App\Services\Demo;

use App\Contracts\ProjectDirectory;

/**
 * Stands in for the organisation-wide project directory, answering from the
 * fictional organisation so no network access is needed.
 */
final class DemoProjectDirectory implements ProjectDirectory
{
    public function search(string $term, int $page = 1, int $perPage = 10): array
    {
        $needle = mb_strtolower(trim($term));

        $matches = array_values(array_filter(
            DemoOrganisation::projects(),
            fn (array $project) => $needle === ''
                || str_contains(mb_strtolower($project['project_name']), $needle)
                || str_contains($project['project_code'], $needle)
                || str_contains(mb_strtolower($project['manager_name']), $needle)
                || str_contains(mb_strtolower($project['director_name']), $needle)
        ));

        return array_slice($matches, $perPage * (max(1, $page) - 1), $perPage);
    }

    public function find(string $projectCode): ?array
    {
        foreach (DemoOrganisation::projects() as $project) {
            if ($project['project_code'] === $projectCode) {
                return $project;
            }
        }

        return null;
    }
}
