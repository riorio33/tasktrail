import { router, usePage } from '@inertiajs/react';
import DashboardTableTotals from './DashboardTableTotals';

// Utils

import { Project, Status } from '@/types/projects';
import { StarIcon } from 'lucide-react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';

type DashboardTableProps = {
    data: Project[];
    searchState: {
        searchString: string;
        showOnlyProjectsWithActions: boolean;
        showOnlyProjectsWithIncomplete: boolean;
        showOnlyProjectsWithMeAsPMorPD: boolean;
    };
    statusData: Status[];
    favorites?: Project[];
};

export function handleFavorite(
    projectCode: string,
    isFavorite?: boolean,
) {
    if (isFavorite) {
        router.delete(
            route('tasktrail.projects.favorite.destroy', { project: projectCode }),
            {
                preserveScroll: true,
                onError: (error) => {
                    console.error('Failed to remove favorite:', error);
                },
            },
        );
    } else {
        router.post(
            route('tasktrail.projects.favorite.store', { project: projectCode }),
            {},
            {
                preserveScroll: true,
                onError: (error) => {
                    console.error('Failed to favorite:', error);
                },
            },
        );
    }
}

function sortProjectsByNotLeadingZero(a: Project, b: Project) {
    const aStartsWithZero = a.project_code.startsWith('0');
    const bStartsWithZero = b.project_code.startsWith('0');

    if (aStartsWithZero && !bStartsWithZero) return 1;
    if (!aStartsWithZero && bStartsWithZero) return -1;
    return 0;
}

const DashboardTable = ({
    data,
    searchState,
    statusData,
    favorites,
}: DashboardTableProps) => {
    const evaluateSearchString = (projectItem: string | null) => {
        return projectItem
            ?.toLowerCase()
            .includes(searchState.searchString.toLowerCase());
    };

    const loadProject = (project_code: string) => {
        router.visit(route('tasktrail.projects.show', project_code));
    };
    const { auth } = usePage().props;

    const filteredData = data?.filter((project) => {
        //Mark project as favorite for star icon display
        project.isFavorite = favorites?.some(
            (fav) => fav.project_code === project.project_code,
        );

        //Filters
        if (
            searchState.showOnlyProjectsWithActions &&
            project.action_logs?.length === 0
        ) {
            return false;
        }

        if (
            searchState.showOnlyProjectsWithIncomplete &&
            (project.action_logs?.length === 0 ||
                project.action_logs.filter(
                    (log) => log.status.name !== 'Completed',
                ).length > 0)
        ) {
            return false;
        }

        if (
            searchState.showOnlyProjectsWithMeAsPMorPD &&
            !(
                project.director_email ===
                auth.user.email.toLowerCase() ||
                project.manager_email.toLowerCase() ===
                auth.user.email.toLowerCase()
            )
        ) {
            return false;
        }

        return (
            evaluateSearchString(project.project_code) ||
            evaluateSearchString(project.project_name) ||
            evaluateSearchString(project.manager_name) ||
            evaluateSearchString(project.director_name)
        );
    });

    filteredData.sort(sortProjectsByNotLeadingZero);

    return (
        <div>
            <h1 className="text-xl font-bold">Projects</h1>
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Favorite</TableHead>
                        <TableHead>Project Code</TableHead>
                        <TableHead>Project Name</TableHead>
                        <TableHead>Project Director</TableHead>
                        <TableHead>Project Manager</TableHead>
                        <TableHead className="text-center">
                            Total Tasks
                        </TableHead>

                        {statusData.map((status) => (
                            <TableHead className="text-center" key={status.id}>
                                {status.name}
                            </TableHead>
                        ))}
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {filteredData.map((project) => {
                        return (
                            <TableRow
                                onClick={() => loadProject(project.project_code)}
                                className="cursor-pointer"
                                key={project.project_code}
                            >
                                <TableCell
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleFavorite(
                                            project.project_code,
                                            project.isFavorite,
                                        );
                                    }}
                                    data-testid="favorite-button"
                                >
                                    <StarIcon
                                        className="h-4 w-4"
                                        fill={
                                            project.isFavorite
                                                ? '#ed9965'
                                                : 'white'
                                        }
                                        stroke={
                                            project.isFavorite
                                                ? '#b8581c'
                                                : 'grey'
                                        }
                                    />
                                </TableCell>

                                <TableCell>{project.project_code}</TableCell>
                                <TableCell>{project.project_name}</TableCell>
                                <TableCell>
                                    {project.director_name}
                                </TableCell>
                                <TableCell>
                                    {project.manager_name}
                                </TableCell>
                                <TableCell
                                    className={`text-center ${project.action_logs?.length
                                            ? ''
                                            : 'naCell'
                                        }`}
                                >
                                    {project.action_logs?.length ?? 0}
                                </TableCell>

                                {statusData.map((status) => (
                                    <DashboardTableTotals
                                        key={status.id}
                                        totalActionsLength={
                                            project.action_logs?.length ?? 0
                                        }
                                        filteredActionLogLength={
                                            project.action_logs?.filter(
                                                (log) =>
                                                    log.status_id === status.id,
                                            )?.length ?? 0
                                        }
                                    />
                                ))}
                            </TableRow>
                        );
                    })}
                </TableBody>
            </Table>
        </div>
    );
};

export default DashboardTable;
