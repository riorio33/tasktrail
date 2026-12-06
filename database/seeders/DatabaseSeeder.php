<?php

namespace Database\Seeders;

use App\Models\Discipline;
use App\Models\StaffMember;
use App\Models\ProjectCategory;
use App\Models\Project;
use App\Models\RequestingGroup;
use App\Models\Stage;
use App\Models\Status;
use App\Models\TaskLevel;
use App\Services\Demo\DemoOrganisation;
use App\Services\TagSchemeService;
use Carbon\CarbonImmutable;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class DatabaseSeeder extends Seeder
{
    private const TRACKED_PROJECTS = 14;

    private const PROJECTS_WITH_TASKS = 10;

    private const PROJECTS_WITH_STAGES = 12;

    private const STAGES = ['Concept', 'Developed design', 'Technical design', 'Construction'];

    /**
     * Work breakdown used for every seeded project: group => task level => tasks.
     */
    private const WORK_BREAKDOWN = [
        'Design basis' => [
            'Brief and scope' => ['Confirm the scope of services against the appointment', 'Record client requirements that affect the design', 'List exclusions and assumptions'],
            'Codes and standards' => ['Agree the governing design codes', 'Check for recent amendments to the standards used'],
            'Design criteria' => ['Set the design life and durability class', 'Agree deflection and vibration limits', 'Confirm fire resistance periods'],
        ],
        'Analysis and calculations' => [
            'Load assessment' => ['Confirm imposed load allowances with the architect', 'Derive wind loads for the site', 'Record load assumptions in the design basis'],
            'Global analysis' => ['Build the analysis model', 'Verify model reactions against a hand check', 'Review stability under lateral load'],
            'Element design' => ['Size the primary beams', 'Check column capacities at each level', 'Design the transfer structure'],
            'Serviceability checks' => ['Check floor deflections', 'Assess footfall vibration'],
        ],
        'Coordination' => [
            'Architectural coordination' => ['Review the setting-out against the latest plans', 'Resolve clashes at the core walls'],
            'Services coordination' => ['Agree riser sizes and positions', 'Confirm plant loads on the roof', 'Coordinate penetrations through beams'],
            'Interface register' => ['Update the interface register', 'Close out open interface queries'],
        ],
        'Drawings and models' => [
            'General arrangement' => ['Issue general arrangement drawings for review', 'Incorporate review comments'],
            'Details' => ['Prepare typical connection details', 'Detail the movement joints'],
            'Model audit' => ['Run the clash detection report', 'Check model against the drawing register'],
        ],
        'Reports and approvals' => [
            'Stage report' => ['Draft the stage report', 'Compile the risk register for the report'],
            'Internal review' => ['Arrange the independent design review', 'Record and close review actions'],
            'Client comments' => ['Respond to client comments on the stage issue'],
        ],
    ];

    private const CATEGORY_BY_GROUP = [
        'Analysis and calculations' => 'Calculation',
        'Coordination' => 'Coordination',
    ];

    /**
     * Fills the app with a fictional organisation's projects and tasks, dated around today.
     * Safe to run repeatedly: it does nothing once statuses exist.
     */
    public function run(TagSchemeService $tagSchemeService): void
    {
        if (Status::query()->exists()) {
            return;
        }

        $now = CarbonImmutable::now();

        $this->seedStatuses();
        $disciplines = $this->seedDisciplines($now);
        $users = $this->seedUsers($now);
        $this->seedAdminAccess($disciplines, $tagSchemeService);

        $statusIds = Status::query()->pluck('id', 'name')->all();
        $projects = array_slice(DemoOrganisation::projects(), 0, self::TRACKED_PROJECTS);
        $actionLogs = [];

        foreach ($projects as $index => $project) {
            Project::create($project);

            if ($project['group_code'] !== config('tasktrail.home_group')) {
                RequestingGroup::create(['group_code' => config('tasktrail.home_group'), 'project_code' => $project['project_code']]);
            }

            if ($index >= self::PROJECTS_WITH_STAGES) {
                continue;
            }

            $stageIds = $this->seedStages($project['project_code'], $index, $now);
            $team = $this->seedProjectDisciplines($project['project_code'], $disciplines, $users, $now);

            if ($index >= self::PROJECTS_WITH_TASKS) {
                continue;
            }

            if ($index % 4 === 0) {
                foreach (['Site query', 'Design change'] as $category) {
                    ProjectCategory::create(['project_id' => (int) $project['project_code'], 'name' => $category]);
                }
            }

            array_push($actionLogs, ...$this->buildProjectTasks($project['project_code'], $stageIds, $team, $statusIds, $now));
        }

        foreach (array_chunk($actionLogs, 200) as $chunk) {
            DB::table('action_logs')->insert($chunk);
        }

        $this->seedConsults($users, $now);

        $demoUser = StaffMember::demo();
        $demoUser->favoriteProjects()->sync([$projects[0]['project_code'], $projects[2]['project_code']]);
    }

    private function seedStatuses(): void
    {
        DB::table('statuses')->insert(array_map(
            fn (int $id, string $name) => ['id' => $id, 'name' => $name, 'pmOnly' => 0, 'mustBeChecked' => 0],
            [1, 2, 5, 6, 7],
            ['Not started', 'In progress', 'Ready for review', 'Reviewed', 'Completed'],
        ));
    }

    /**
     * @return array<string, int> discipline title => id
     */
    private function seedDisciplines(CarbonImmutable $now): array
    {
        // Fixed ids keep the reference data identical however many times the database is seeded.
        DB::table('disciplines')->insert(array_map(
            fn (int $index, string $title, string $stub) => ['id' => $index + 1, 'title' => $title, 'stub' => $stub, 'created_at' => $now, 'updated_at' => $now],
            array_keys(array_values(DemoOrganisation::disciplines())),
            array_keys(DemoOrganisation::disciplines()),
            array_values(DemoOrganisation::disciplines()),
        ));

        return Discipline::query()->pluck('id', 'title')->all();
    }

    /**
     * @return list<array{id: int, department: string, senior: bool}>
     */
    private function seedUsers(CarbonImmutable $now): array
    {
        DB::table('staff_members')->insert(array_map(fn (array $person) => [
            'directory_id' => $person['id'],
            'display_name' => $person['displayName'],
            'email' => $person['mail'],
            'created_at' => $now,
            'updated_at' => $now,
        ], DemoOrganisation::staff()));

        $ids = StaffMember::query()->pluck('id', 'directory_id');

        return array_map(fn (array $person) => [
            'id' => $ids[$person['id']],
            'department' => $person['department'],
            'senior' => ! in_array($person['jobTitle'], ['Engineer', 'Graduate Engineer'], true),
        ], DemoOrganisation::staff());
    }

    /**
     * @param  array<string, int>  $disciplines
     */
    private function seedAdminAccess(array $disciplines, TagSchemeService $tagSchemeService): void
    {
        $demoUser = StaffMember::demo();
        $demoUser->adminDisciplines()->sync([
            $disciplines['Structural'], $disciplines['Mechanical'], $disciplines['Electrical'], $disciplines['Fire'],
        ]);

        $tagSchemeService->createTagScheme([
            ['name' => 'Material', 'options' => [
                ['name' => 'Steel', 'default' => true],
                ['name' => 'Concrete', 'options' => [['name' => 'In situ'], ['name' => 'Precast'], ['name' => 'Post-tensioned']]],
                ['name' => 'Timber'],
                ['name' => 'Masonry'],
            ]],
            ['name' => 'Element', 'other_allowed' => 'on', 'options' => [
                ['name' => 'Foundations'], ['name' => 'Frame'], ['name' => 'Floors'], ['name' => 'Stability system'],
            ]],
        ], $disciplines['Structural']);
    }

    /**
     * @return list<int>
     */
    private function seedStages(string $projectCode, int $projectIndex, CarbonImmutable $now): array
    {
        $stageIds = [];

        foreach (self::STAGES as $order => $title) {
            $stageIds[] = Stage::create([
                'title' => $title,
                'project_code' => $projectCode,
                'listOrder' => $order,
                'locked' => $order === 0 && $projectIndex % 3 === 0,
            ])->id;
        }

        return $stageIds;
    }

    /**
     * Gives the project a handful of disciplines, each with a lead, and returns who works in each.
     *
     * @param  array<string, int>  $disciplines
     * @param  list<array{id: int, department: string, senior: bool}>  $users
     * @return list<array{discipline_id: int, members: list<int>, checkers: list<int>}>
     */
    private function seedProjectDisciplines(string $projectCode, array $disciplines, array $users, CarbonImmutable $now): array
    {
        $titles = ['Structural'];

        foreach (['Mechanical', 'Electrical', 'Public Health', 'Façades', 'Fire', 'Civil'] as $title) {
            if (DemoOrganisation::unit("discipline|$projectCode|$title") < 0.55) {
                $titles[] = $title;
            }
        }

        $team = [];
        $rows = [];

        foreach ($titles as $title) {
            $members = array_values(array_filter($users, fn (array $user) => $user['department'] === $title));
            $seniors = array_values(array_filter($members, fn (array $user) => $user['senior']));
            $lead = $seniors[(int) floor(DemoOrganisation::unit("lead|$projectCode|$title") * count($seniors))];

            $rows[] = [
                'project_code' => $projectCode,
                'discipline_id' => $disciplines[$title],
                'lead_id' => $lead['id'],
                'created_at' => $now,
                'updated_at' => $now,
            ];

            $team[] = [
                'discipline_id' => $disciplines[$title],
                'members' => array_column($members, 'id'),
                'checkers' => array_column($seniors, 'id'),
            ];
        }

        DB::table('project_disciplines')->insert($rows);

        return $team;
    }

    /**
     * Creates the project's task levels and returns its tasks ready for a bulk insert.
     *
     * @param  list<int>  $stageIds
     * @param  list<array{discipline_id: int, members: list<int>, checkers: list<int>}>  $team
     * @param  array<string, int>  $statusIds
     * @return list<array<string, mixed>>
     */
    private function buildProjectTasks(string $projectCode, array $stageIds, array $team, array $statusIds, CarbonImmutable $now): array
    {
        $tasks = [];
        $groupOrder = 0;

        foreach (self::WORK_BREAKDOWN as $groupName => $levels) {
            $group = TaskLevel::create(['name' => $groupName, 'path' => "pending-$projectCode-$groupOrder", 'order' => ++$groupOrder, 'project_code' => $projectCode]);
            $group->update(['path' => (string) $group->id]);
            $levelOrder = 0;

            foreach ($levels as $levelName => $taskNames) {
                $level = TaskLevel::create(['name' => $levelName, 'path' => "pending-$projectCode-$groupOrder-$levelOrder", 'order' => ++$levelOrder, 'project_code' => $projectCode]);
                $level->update(['path' => "{$group->id}.{$level->id}"]);

                foreach ($taskNames as $taskName) {
                    $key = "$projectCode|$levelName|$taskName";

                    // Not every project needs every task, which keeps the projects from looking identical.
                    if (DemoOrganisation::unit("include|$key") < 0.2) {
                        continue;
                    }

                    $tasks[] = $this->buildTask($key, $projectCode, $taskName, $groupName, $level->id, $stageIds, $team, $statusIds, $now);
                }
            }
        }

        return $tasks;
    }

    /**
     * @param  list<int>  $stageIds
     * @param  list<array{discipline_id: int, members: list<int>, checkers: list<int>}>  $team
     * @param  array<string, int>  $statusIds
     * @return array<string, mixed>
     */
    private function buildTask(string $key, string $projectCode, string $name, string $groupName, int $taskLevelId, array $stageIds, array $team, array $statusIds, CarbonImmutable $now): array
    {
        $pick = fn (string $salt, array $options) => $options[(int) floor(DemoOrganisation::unit("$salt|$key") * count($options))];

        // Earlier stages are mostly finished and later ones mostly untouched.
        $stageIndex = (int) floor(DemoOrganisation::unit("stage|$key") ** 1.6 * count($stageIds));
        $progress = DemoOrganisation::unit("progress|$key") + [0.55, 0.15, -0.25, -0.6][$stageIndex];
        $status = match (true) {
            $progress >= 0.8 => 'Completed',
            $progress >= 0.65 => 'Reviewed',
            $progress >= 0.5 => 'Ready for review',
            $progress >= 0.25 => 'In progress',
            default => 'Not started',
        };

        $discipline = $pick('discipline', $team);
        $assigneeId = DemoOrganisation::unit("assigned|$key") < 0.85 ? $pick('assignee', $discipline['members']) : null;
        $otherCheckers = array_values(array_diff($discipline['checkers'], [$assigneeId]));
        $checkerId = $assigneeId !== null && $otherCheckers !== [] && DemoOrganisation::unit("checked|$key") < 0.8
            ? $pick('checker', $otherCheckers)
            : null;

        $raised = $now->subDays(20 + (int) floor(DemoOrganisation::unit("raised|$key") * 120))->startOfDay();
        $due = $raised->addDays(21 + (int) floor(DemoOrganisation::unit("due|$key") * 110));
        $finished = in_array($status, ['Reviewed', 'Completed'], true) ? min($due->subDays(2), $now->subDay()) : null;

        return [
            'project_code' => $projectCode,
            'action' => $name,
            'response' => $pick('response', [
                'See the design basis for the agreed approach.',
                'Carry out in line with the discipline quality plan.',
                'Agree the output with the discipline lead before issue.',
                null,
            ]),
            'comment' => $status === 'Not started' ? null : $pick('comment', [
                'Waiting on updated information from the design team.',
                'First pass complete, minor comments to close.',
                'On programme.',
                null,
            ]),
            'completed' => $status === 'Completed' ? 1 : 0,
            'completed_date' => $status === 'Completed' ? $finished : null,
            'checked_date' => $checkerId !== null ? $finished : null,
            'raised_date' => $raised,
            'actionby_date' => $due,
            'stage_id' => $stageIds[$stageIndex],
            'status_id' => $statusIds[$status],
            'priority' => $pick('priority', ['Low', 'Medium', 'Medium', 'High', null]),
            'category' => self::CATEGORY_BY_GROUP[$groupName] ?? $pick('category', [null, null, 'RFI']),
            'task_plan' => $pick('plan', ['Not required (see Description)', 'Not started', 'In progress', 'Ready for review', 'Reviewed', null]),
            'tasklevel_id' => $taskLevelId,
            'discipline_id' => $discipline['discipline_id'],
            'assignee_id' => $assigneeId,
            'checker_id' => $checkerId,
            'created_at' => $raised,
            'updated_at' => $now,
        ];
    }

    /**
     * Records that a specialist or a peer was consulted on a scattering of tasks.
     *
     * @param  list<array{id: int, department: string, senior: bool}>  $users
     */
    private function seedConsults(array $users, CarbonImmutable $now): void
    {
        $seniors = array_column(array_filter($users, fn (array $user) => $user['senior']), 'id');
        $everyone = array_column($users, 'id');
        $experts = [];
        $peers = [];

        foreach (DB::table('action_logs')->pluck('id') as $actionLogId) {
            if (DemoOrganisation::unit("expert|$actionLogId") < 0.08) {
                $experts[] = [
                    'action_log_id' => $actionLogId,
                    'staff_member_id' => $seniors[(int) floor(DemoOrganisation::unit("expert-who|$actionLogId") * count($seniors))],
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }

            if (DemoOrganisation::unit("peer|$actionLogId") < 0.08) {
                $peers[] = [
                    'action_log_id' => $actionLogId,
                    'staff_member_id' => $everyone[(int) floor(DemoOrganisation::unit("peer-who|$actionLogId") * count($everyone))],
                    'created_at' => $now,
                    'updated_at' => $now,
                ];
            }
        }

        DB::table('action_log_expert')->insert($experts);
        DB::table('action_log_peer')->insert($peers);
    }
}
