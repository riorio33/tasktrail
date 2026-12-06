import { useMemo } from 'react';
import ActionsTable from '../Components/Tracker/ActionsTable';
import ProjectDetails from '../Components/Tracker/ProjectDetails';
import TrackerTutorial from '../Components/TrackerTutorial';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { PageProps } from '@/types';
import {
    ActionLog,
    Discipline,
    DraftableTaskLevel,
    Project,
    Status,
    TaskLevel,
} from '@/types/projects';
import { Head, usePage } from '@inertiajs/react';

export type TrackerProps = PageProps & {
    project: Project;
    projects?: Pick<Project, 'project_code' | 'project_name'>[];
    statuses: Status[];
    taskLevels: TaskLevel[];
    disciplines: Discipline[];
    isFavorite?: boolean;
};

export type SearchState = {
    stage_id: number;
    staff_id: number;
    status_id: number;
    completed: string;
};

export type TrackerPage = ReturnType<typeof usePage<TrackerProps>>;

export function initialiseTaskLevelData(
    taskLevels: TaskLevel[],
): DraftableTaskLevel[] {
    return taskLevels.map(function addDraftStatus(
        taskLevel: TaskLevel,
    ): DraftableTaskLevel {
        return {
            ...taskLevel,
            id: taskLevel.id.toString(),
            children: taskLevel.children.map(addDraftStatus),
            isDraft: false,
        };
    });
}

export default function Tracker({
    project,
    statuses,
    taskLevels,
    isFavorite,
}: TrackerProps) {
    const sortedActionLogs = useMemo(() => {
        const actionLogs: ActionLog[] = [];
        taskLevels.forEach(function extractActionLogs(taskLevel) {
            actionLogs.push(...taskLevel.actionlogs);
            if (taskLevel.children.length > 0) {
                taskLevel.children.forEach(extractActionLogs);
            }
        });
        return actionLogs;
    }, [taskLevels]);

    return (
        <AuthenticatedLayout>
            <Head title={project.project_name} />
            <TrackerTutorial />

            <div className="pb-2 pl-4 pr-4" data-tour="project-tracker">
                <ProjectDetails project={project} isFavorite={isFavorite} />
            </div>

            <ActionsTable
                data={{ ...project, action_logs: sortedActionLogs }}
                statusData={statuses}
                taskLevelData={taskLevels}
            />
        </AuthenticatedLayout>
    );
}