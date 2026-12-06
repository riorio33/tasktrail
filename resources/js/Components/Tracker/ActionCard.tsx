import { TrackerProps } from '../../Pages/Tracker';
import { ActionLog } from '@/types/projects';
import { useAssigneeFrequencyByDiscipline } from '@/utils/useAssigneeFrequencyByDiscipline';
import { usePage } from '@inertiajs/react';
import '@mdxeditor/editor/style.css';
import { useMemo } from 'react';
import { Dialog, DialogContent } from '@/Components/ui/dialog';
import { Separator } from '@/Components/ui/separator';
import ActionCardMainPanel from './ActionCardMainPanel';
import ActionCardSidebar from './ActionCardSidebar';
import Consults from './Consults';

type ActionCardProps = {
    actionLog: ActionLog;
    open: boolean;
    onOpenChange: (open: boolean) => void;
};

const ActionCard = ({ actionLog, open, onOpenChange }: ActionCardProps) => {
    const {
        project: { tasklevels, project_disciplines, action_logs },
        statuses,
    } = usePage<TrackerProps>().props;

    const taskLevelChain = useMemo(() => {
        const byId = tasklevels.reduce(
            (acc, taskLevel) => {
                acc[taskLevel.id] = taskLevel;
                return acc;
            },
            {} as Record<number, (typeof tasklevels)[0]>,
        );
        const taskLevel = byId[actionLog.tasklevel_id];
        const chain = taskLevel.path.split('.').map((id) => byId[parseInt(id)]);
        return chain;
    }, [tasklevels, actionLog]);

    const taskStatus = statuses.find(({ id }) => id === actionLog.status_id);
    const assigneeFrequencyByDiscipline =
        useAssigneeFrequencyByDiscipline(action_logs);

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-h-screen min-w-[1100px] max-w-[900px] overflow-y-auto">
                <div className="grid grid-cols-[auto_40px_1fr_40px_260px]">
                    <ActionCardSidebar
                        actionLog={actionLog}
                        project_disciplines={project_disciplines}
                        assigneeFrequencyByDiscipline={
                            assigneeFrequencyByDiscipline
                        }
                    />
                    <Separator orientation="vertical" className="mx-auto" />
                    <ActionCardMainPanel
                        actionLog={actionLog}
                        taskLevelChain={taskLevelChain}
                        taskStatus={taskStatus}
                    />
                    <Separator orientation="vertical" className="mx-auto" />
                    <Consults actionLog={actionLog} />
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ActionCard;
