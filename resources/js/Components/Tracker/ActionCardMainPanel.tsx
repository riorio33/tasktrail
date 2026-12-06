import { ActionLog, Status, TaskLevel } from '@/types/projects';
import { mutate } from '@/utils/mutateTable';
import { Fragment } from 'react/jsx-runtime';
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbList,
    BreadcrumbSeparator,
} from '@/Components/ui/breadcrumb';
import { DialogHeader, DialogTitle } from '@/Components/ui/dialog';
import MarkdownEditor from './MarkdownEditor';

type ActionCardMainPanelProps = {
    actionLog: ActionLog;
    taskLevelChain: TaskLevel[];
    taskStatus?: Status;
};

const statusColors = {
    'Not required (see Description)': 'bg-gray-400',
    'Not started': 'bg-gray-400',
    'In progress': 'bg-amber-500',
    'Ready for review': 'bg-yellow-500',
    Reviewed: 'bg-teal-500',
    Completed: 'bg-green-500',
};

const ActionCardMainPanel = ({
    actionLog,
    taskLevelChain,
    taskStatus,
}: ActionCardMainPanelProps) => {
    return (
        <div className="flex flex-col gap-4">
            <Breadcrumb>
                <BreadcrumbList>
                    {taskLevelChain.map((taskLevel, index) => (
                        <Fragment key={taskLevel.id}>
                            <BreadcrumbItem>{taskLevel.name}</BreadcrumbItem>
                            {index + 1 !== taskLevelChain.length && (
                                <BreadcrumbSeparator />
                            )}
                        </Fragment>
                    ))}
                </BreadcrumbList>
            </Breadcrumb>
            <DialogHeader>
                <DialogTitle className="text-3xl">
                    {actionLog.action}
                </DialogTitle>
            </DialogHeader>
            <h1 className="text-lg">Description</h1>
            <MarkdownEditor
                text={actionLog.response ?? ''}
                saveText={(md) => {
                    mutate({
                        id: actionLog.id,
                        response: md,
                    });
                }}
            />
            <h1 className="text-lg">Task Plan</h1>
            <MarkdownEditor
                text={actionLog.comment ?? ''}
                saveText={(md) => {
                    mutate({
                        id: actionLog.id,
                        comment: md,
                    });
                }}
            />
            <div className="mt-auto flex gap-2 self-end">
                <div className="grid grid-cols-[min-content_1fr] gap-2">
                    <span className="whitespace-nowrap text-sm font-semibold">
                        Task Plan:
                    </span>
                    <div className="flex items-center gap-2">
                        <span
                            className={`h-3 w-3 rounded-full ${actionLog.task_plan ? statusColors[actionLog.task_plan] : statusColors['Not started']}`}
                        ></span>
                        <span>{actionLog.task_plan ?? 'Not Started'}</span>
                    </div>
                    <span className="text-sm font-semibold">Task:</span>
                    <div className="flex items-center gap-2">
                        <span
                            className={`h-3 w-3 rounded-full ${taskStatus ? statusColors[taskStatus.name as keyof typeof statusColors] : statusColors['Not started']}`}
                        ></span>
                        <span>{taskStatus?.name ?? 'Not Started'}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ActionCardMainPanel;
