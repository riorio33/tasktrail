import { router } from '@inertiajs/react';
import DashboardTableTotals from './DashboardTableTotals';

// Utils

import { Button } from '@/Components/ui/button';
import { Project, Status } from '@/types/projects';
import { ChevronDown, ChevronUp, StarIcon } from 'lucide-react';
import { useState } from 'react';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';
import { handleFavorite } from './DashboardTable';

type DashboardTableProps = {
    statusData: Status[];
    favorites?: Project[];
};

const FavoriteProjects = ({ favorites, statusData }: DashboardTableProps) => {
    const [collapsedFavorite, setCollapsedFavorite] = useState<boolean>(true);
    const loadProject = (project_code: string) => {
        router.visit(route('tasktrail.projects.show', project_code));
    };

    if (favorites && favorites?.length > 0) {
        return (
            <div>
                <div className="flex">
                    <h1 className="mr-2 text-xl font-bold">
                        Favourite Projects
                    </h1>
                    <Button
                        className="pb-3"
                        variant={'ghost'}
                        onClick={() => {
                            setCollapsedFavorite(!collapsedFavorite);
                        }}
                    >
                        {collapsedFavorite ? <ChevronDown /> : <ChevronUp />}
                    </Button>
                </div>

                {collapsedFavorite && (
                    <Table className="mb-4" data-testid="favorite-table">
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
                                    <TableHead
                                        className="text-center"
                                        key={status.id}
                                    >
                                        {status.name}
                                    </TableHead>
                                ))}
                            </TableRow>
                        </TableHeader>

                        <TableBody>
                            {favorites &&
                                favorites.map((project) => {
                                    return (
                                        <TableRow
                                            onClick={() =>
                                                loadProject(project.project_code)
                                            }
                                            className="cursor-pointer"
                                            key={project.project_code}
                                        >
                                            <TableCell
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleFavorite(
                                                        project.project_code,
                                                        true,
                                                    );
                                                }}
                                            >
                                                <StarIcon
                                                    className="h-4 w-4"
                                                    fill="#ed9965"
                                                    stroke="#b8581c"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {project.project_code}
                                            </TableCell>
                                            <TableCell>
                                                {project.project_name}
                                            </TableCell>
                                            <TableCell>
                                                {project.director_name}
                                            </TableCell>
                                            <TableCell>
                                                {project.manager_name}
                                            </TableCell>
                                            <TableCell
                                                className={`text-center ${
                                                    project.action_logs?.length
                                                        ? ''
                                                        : 'naCell'
                                                }`}
                                            >
                                                {project.action_logs?.length ??
                                                    0}
                                            </TableCell>

                                            {statusData.map((status) => (
                                                <DashboardTableTotals
                                                    key={status.id}
                                                    totalActionsLength={
                                                        project.action_logs
                                                            ?.length ?? 0
                                                    }
                                                    filteredActionLogLength={
                                                        project.action_logs?.filter(
                                                            (log) =>
                                                                log.status_id ===
                                                                status.id,
                                                        )?.length ?? 0
                                                    }
                                                />
                                            ))}
                                        </TableRow>
                                    );
                                })}
                        </TableBody>
                    </Table>
                )}
            </div>
        );
    }
};

export default FavoriteProjects;
