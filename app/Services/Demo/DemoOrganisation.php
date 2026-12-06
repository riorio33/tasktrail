<?php

namespace App\Services\Demo;

/**
 * The fictional organisation behind the demo: its people and its projects.
 * Every name is invented; none refers to a real person, client or building.
 */
final class DemoOrganisation
{
    public const HOME_GROUP = 'ENG01';

    private const PEOPLE = [
        ['Maren', 'Aldiss', 'Director', 'Project Management'],
        ['Tobin', 'Okonkwo', 'Associate Director', 'Structural'],
        ['Selene', 'Harcastle', 'Associate', 'Mechanical'],
        ['Idris', 'Fenwick', 'Senior Engineer', 'Structural'],
        ['Rosalind', 'Achterberg', 'Senior Engineer', 'Electrical'],
        ['Kwame', 'Thistlewood', 'Engineer', 'Structural'],
        ['Ottilie', 'Varga', 'Engineer', 'Mechanical'],
        ['Benedikt', 'Oyelaran', 'Senior Engineer', 'Public Health'],
        ['Isolde', 'Marchetti', 'Associate', 'Façades'],
        ['Cormac', 'Adeyemi', 'Engineer', 'Electrical'],
        ['Yara', 'Lindholm', 'Graduate Engineer', 'Structural'],
        ['Fintan', 'Nakashima', 'Senior Engineer', 'Fire'],
        ['Delphine', 'Okafor', 'Engineer', 'Acoustics'],
        ['Rurik', 'Castellane', 'Associate', 'Civil'],
        ['Amara', 'Whitlock', 'Senior Consultant', 'Sustainability'],
        ['Leopold', 'Tanaka', 'Engineer', 'Lighting'],
        ['Niamh', 'Haverford', 'Senior Engineer', 'Mechanical'],
        ['Zubair', 'Lockhart', 'Engineer', 'Civil'],
        ['Henrietta', 'Mbeki', 'Associate Director', 'Mechanical'],
        ['Caspian', 'Rossetti', 'Graduate Engineer', 'Electrical'],
        ['Thandiwe', 'Ashcroft', 'Senior Engineer', 'Façades'],
        ['Emrys', 'Kovalenko', 'Engineer', 'Public Health'],
        ['Liesel', 'Abernathy', 'Digital Lead', 'Digital'],
        ['Oisin', 'Dragomir', 'Engineer', 'Fire'],
        ['Farah', 'Pemberton', 'Senior Engineer', 'Structural'],
        ['Anselm', 'Chukwu', 'Engineer', 'Sustainability'],
        ['Brigid', 'Santoro', 'Project Manager', 'Project Management'],
        ['Matteo', 'Eriksen', 'Graduate Engineer', 'Mechanical'],
        ['Sunniva', 'Ramachandran', 'Senior Engineer', 'Electrical'],
        ['Ptolemy', 'Greaves', 'Associate', 'Structural'],
        ['Ines', 'Wojcik', 'Engineer', 'Acoustics'],
        ['Dashiell', 'Mensah', 'Engineer', 'Structural'],
        ['Clementine', 'Yoshida', 'Senior Consultant', 'Digital'],
        ['Lorcan', 'Bellweather', 'Project Manager', 'Project Management'],
        ['Adaeze', 'Sorrento', 'Engineer', 'Lighting'],
        ['Viggo', 'Hartigan', 'Senior Engineer', 'Civil'],
    ];

    private const OFFICES = ['London', 'Manchester', 'Bristol', 'Leeds', 'Edinburgh', 'Dublin'];

    private const DISCIPLINES = [
        'Structural' => 'structural',
        'Mechanical' => 'mechanical',
        'Electrical' => 'electrical',
        'Public Health' => 'public-health',
        'Façades' => 'facades',
        'Fire' => 'fire',
        'Acoustics' => 'acoustics',
        'Civil' => 'civil',
        'Sustainability' => 'sustainability',
        'Lighting' => 'lighting',
        'Digital' => 'digital',
        'Project Management' => 'project-management',
    ];

    private const PROJECT_PLACES = [
        'Calder Wharf', 'Thornfield', 'Marlow Street', 'Brackenridge', 'Saltaire Row', 'Ember Lane', 'Wrenbury',
        'Halcyon Yard', 'Kittering', 'Aldgate North', 'Pennyworth', 'Lowther Quay', 'Fallowmere', 'Greycoat',
        'Tamsin Hill', 'Oakhanger', 'Redfern Cross', 'Linden Reach', 'Coldharbour', 'Vesper Green',
    ];

    private const PROJECT_TYPES = [
        ['Offices', 'Commercial'], ['Academy', 'Education'], ['Station', 'Transport'], ['Health Centre', 'Healthcare'],
        ['Apartments', 'Residential'], ['Laboratories', 'Science'], ['Theatre', 'Arts and Culture'],
        ['Distribution Hub', 'Industrial'], ['Leisure Centre', 'Sport'],
    ];

    /**
     * @return array<string, string> title => stub
     */
    public static function disciplines(): array
    {
        return self::DISCIPLINES;
    }

    /**
     * @return list<array{id: string, displayName: string, givenName: string, surname: string, mail: string, jobTitle: string, department: string, officeLocation: string}>
     */
    public static function staff(): array
    {
        $staff = [];

        foreach (self::PEOPLE as $index => [$givenName, $surname, $jobTitle, $department]) {
            $hash = md5("staff|$givenName|$surname");

            $staff[] = [
                'id' => sprintf(
                    '%s-%s-%s-%s-%s',
                    substr($hash, 0, 8), substr($hash, 8, 4), substr($hash, 12, 4), substr($hash, 16, 4), substr($hash, 20, 12),
                ),
                'displayName' => "$givenName $surname",
                'givenName' => $givenName,
                'surname' => $surname,
                'mail' => strtolower("$givenName.$surname").'@tasktrail.example',
                'jobTitle' => $jobTitle,
                'department' => $department,
                'officeLocation' => self::OFFICES[$index % count(self::OFFICES)],
            ];
        }

        return $staff;
    }

    /**
     * The person every visitor is signed in as.
     *
     * @return array{id: string, displayName: string, givenName: string, surname: string, mail: string, jobTitle: string, department: string, officeLocation: string}
     */
    public static function demoPerson(): array
    {
        return self::staff()[3];
    }

    /**
     * Every live project the organisation has. Only some are tracked locally;
     * the rest are found through a deep search and added when first opened.
     *
     * @return list<array<string, mixed>>
     */
    public static function projects(): array
    {
        $staff = self::staff();
        $leaders = array_values(array_filter($staff, fn (array $person) => in_array(
            $person['jobTitle'],
            ['Director', 'Associate Director', 'Associate', 'Project Manager'],
            true,
        )));
        $projects = [];

        for ($index = 0; $index < 36; $index++) {
            // 20 places and 9 types share no factor, so every pairing below is distinct.
            [$type, $sector] = self::PROJECT_TYPES[$index % count(self::PROJECT_TYPES)];
            $code = sprintf('%05d', 30140 + $index * 53);
            $director = $leaders[$index % count($leaders)];
            $manager = $leaders[($index * 3 + 1) % count($leaders)];
            $homeGroup = self::unit("group|$code") < 0.75;

            $projects[] = [
                'project_code' => $code,
                'project_name' => self::PROJECT_PLACES[$index % count(self::PROJECT_PLACES)].' '.$type,
                'director_name' => $director['displayName'],
                'director_email' => $director['mail'],
                'manager_name' => $manager['displayName'],
                'manager_email' => $manager['mail'],
                'is_live' => true,
                'client_type' => ['Private developer', 'Local authority', 'University', 'Health trust'][$index % 4],
                'project_type' => ['New build', 'Refurbishment', 'Extension'][$index % 3],
                'sector' => $sector,
                'start_date' => sprintf('%d-%02d-01 00:00:00', 2023 + intdiv($index, 12), $index % 12 + 1),
                'group_code' => $homeGroup ? self::HOME_GROUP : ['INF02', 'ENV03'][$index % 2],
                'original_fee' => (string) (40000 + (int) floor(self::unit("fee|$code") * 90) * 5000),
                'demo' => false,
            ];
        }

        return $projects;
    }

    /**
     * Stable pseudo-random number in [0, 1) derived from a key, so every run produces the same data.
     */
    public static function unit(string $key): float
    {
        return (crc32($key) % 100000) / 100000;
    }
}
