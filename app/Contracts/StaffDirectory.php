<?php

namespace App\Contracts;

/**
 * Read-only access to the organisation's staff directory.
 */
interface StaffDirectory
{
    /**
     * People whose name, email or role contains the term.
     *
     * @return list<array{id: string, displayName: string, givenName: string, surname: string, mail: string, jobTitle: string, department: string, officeLocation: string}>
     */
    public function search(string $term, int $limit = 10): array;

    /**
     * @return array{id: string, displayName: string, givenName: string, surname: string, mail: string, jobTitle: string, department: string, officeLocation: string}|null
     */
    public function find(string $id): ?array;
}
