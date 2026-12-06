<?php

namespace App\Services\Demo;

use App\Contracts\StaffDirectory;

/**
 * Stands in for the organisation's staff directory, answering from the fictional organisation.
 */
final class DemoStaffDirectory implements StaffDirectory
{
    public function search(string $term, int $limit = 10): array
    {
        $needle = mb_strtolower(trim($term));

        if ($needle === '') {
            return [];
        }

        $matches = array_filter(
            DemoOrganisation::staff(),
            fn (array $person) => str_contains(mb_strtolower($person['displayName']), $needle)
                || str_contains($person['mail'], $needle)
                || str_contains(mb_strtolower($person['jobTitle']), $needle)
                || str_contains(mb_strtolower($person['department']), $needle)
        );

        return array_slice(array_values($matches), 0, $limit);
    }

    public function find(string $id): ?array
    {
        foreach (DemoOrganisation::staff() as $person) {
            if ($person['id'] === $id) {
                return $person;
            }
        }

        return null;
    }
}
