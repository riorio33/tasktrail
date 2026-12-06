import { ActionLog, Status } from '@/types/projects';
import { Actions } from '@/types/user';
import { Link } from '@inertiajs/react';
import { Link as LinkIcon } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/Components/ui/button';
import { Separator } from '@/Components/ui/separator';
import ActionsTable from './ActionsTable';
import Filters from './Filters';

export type DueFilter = '7d' | '30d' | '90d' | null;
export type StatusFilter = Status['id'][] | null;
export type RoleFilter = 'Assignee' | 'Checker' | null;

type ProjectActionsProps = { actions: Actions; statuses: Status[] };

const ProjectActions = ({ actions, statuses }: ProjectActionsProps) => {
    const [dueFilter, setDueFilter] = useState<DueFilter>(null);
    const [statusFilter, setStatusFilter] = useState<StatusFilter>(null);
    const [roleFilter, setRoleFilter] = useState<RoleFilter>(null);

    const dueFilterFn = (actionLog: ActionLog) => {
        if (!actionLog.actionby_date) {
            return !Boolean(dueFilter);
        }
        const today = new Date();
        const dueDate = new Date(actionLog.actionby_date);
        switch (dueFilter) {
            case '7d':
                const sevenDays = new Date(today);
                sevenDays.setDate(today.getDate() + 7);
                return dueDate < sevenDays;
            case '30d':
                const thirtyDays = new Date(today);
                thirtyDays.setDate(today.getDate() + 30);
                return dueDate < thirtyDays;
            case '90d':
                const ninetyDays = new Date(today);
                ninetyDays.setDate(today.getDate() + 90);
                return dueDate < ninetyDays;
            default:
                return true;
        }
    };

    const statusFilterFn = (actionLog: ActionLog) =>
        !statusFilter || statusFilter.includes(actionLog.status.id);

    return (
        <div className="mt-4">
            <Filters
                statuses={statuses}
                dueFilter={dueFilter}
                setDueFilter={setDueFilter}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
                roleFilter={roleFilter}
                setRoleFilter={setRoleFilter}
            />
            {Object.entries(actions).map(([projectCode, actions]) => {
                const filteredAssignedActions = actions.assigned
                    .filter(dueFilterFn)
                    .filter(statusFilterFn);

                const filteredCheckerActions = actions.checker
                    .filter(dueFilterFn)
                    .filter(statusFilterFn);

                if (
                    filteredCheckerActions.length === 0 &&
                    filteredAssignedActions.length === 0
                )
                    return null;

                if (
                    roleFilter === 'Assignee' &&
                    filteredAssignedActions.length === 0
                )
                    return null;

                if (
                    roleFilter === 'Checker' &&
                    filteredCheckerActions.length === 0
                )
                    return null;

                return (
                    <div key={projectCode}>
                        <div className="mb-2 mt-4 flex items-center gap-4">
                            <h3 className="text-lg font-semibold">
                                {projectCode} - {actions.title}
                            </h3>
                            <Link href={`/projects/${projectCode}`}>
                                <Button
                                    variant={'outline'}
                                    size="icon"
                                    aria-label="View Project"
                                >
                                    <LinkIcon />
                                </Button>
                            </Link>
                        </div>
                        <div className="flex">
                            <Separator
                                orientation="vertical"
                                className="mr-2 h-[unset]"
                            />
                            <div className="flex grow flex-col gap-4">
                                {roleFilter !== 'Checker' &&
                                    filteredAssignedActions.length ? (
                                    <div className="w-full">
                                        <h4 className="mb-2 ml-4 text-lg font-semibold text-gray-600">
                                            Assignee:
                                        </h4>
                                        <ActionsTable
                                            otherPartyType="checker"
                                            className="ml-6"
                                            actionLogs={filteredAssignedActions}
                                        />
                                    </div>
                                ) : null}
                                {roleFilter !== 'Assignee' &&
                                    filteredCheckerActions.length ? (
                                    <div className="w-full">
                                        <h4 className="mb-2 ml-4 text-lg font-semibold text-gray-600">
                                            Reviewer:
                                        </h4>
                                        <ActionsTable
                                            otherPartyType="assignee"
                                            className="ml-6"
                                            actionLogs={filteredCheckerActions}
                                        />
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    </div>
                );
            })}
            {Object.keys(actions).length === 0 && (
                <div className="mt-4 text-center text-muted-foreground">
                    <p>No tasks assigned</p>
                </div>
            )}
        </div>
    );
};

export default ProjectActions;
