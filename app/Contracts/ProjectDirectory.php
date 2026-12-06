<?php

namespace App\Contracts;

/**
 * Read-only access to the organisation-wide directory of live projects.
 * Records use the same field names as the local project table.
 */
interface ProjectDirectory
{
    /**
     * Projects whose title, number, manager or director contains the term.
     *
     * @return list<array<string, mixed>>
     */
    public function search(string $term, int $page = 1, int $perPage = 10): array;

    /**
     * @return array<string, mixed>|null
     */
    public function find(string $projectCode): ?array;
}
