import { useState } from 'react';
import clsx from 'clsx';
import { formatDateString } from '@/lib/utils';
import { ActionLog } from '@/types/projects';
import { router } from '@inertiajs/react';
import { Dock, ArrowDownUp, ArrowUp, ArrowDown } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';


export type SortDirection = 'asc' | 'desc' | null;

type AppointeeType = 'assignee' | 'checker';

export type SortState = {
    column: string | null;
    direction: SortDirection;
};

type ActionsTableProps = {
    actionLogs: ActionLog[];
    className?: string;
    otherPartyType: AppointeeType;
};

// Define order for sorting statuses
export const statusProgression: { [key: string]: number } = {
    'Not required (see Description)': 1,
    'Not started': 2,
    'In progress': 3,
    'Ready for review': 4,
    'Reviewed': 5,
    // Fallback value for possible future statuses
    'fallback': 999
};

const isDueDatePast = (dateString: string | null) => {
    if (!dateString) return false;
    const date = new Date(dateString);
    return date < new Date();
}

const ActionsTable = ({
    actionLogs,
    className,
    otherPartyType,
}: ActionsTableProps) => {
    const [sortState, setSortState] = useState<SortState>({
        column: null,
        direction: null,
    });

    const getAppointeeLabel = (type: AppointeeType): string => {
        return type === 'assignee' ? 'Assignee' : 'Reviewer';
    }

    const handleSortChange = (column: string) => {
        setSortState(currentSort => {
            // If clicking on the sorted column, cycles through sort directions
            if (currentSort.column === column) {
                if (currentSort.direction === null) return { column, direction: 'asc' };
                if (currentSort.direction === 'asc') return { column, direction: 'desc' };
                return { column: null, direction: null }; // Reset sorting
            }
            // If clicking on a different column, sets the sort direction to ascending
            return { column, direction: 'asc' };
        });
    };

    const renderSortButton = (column: string, label: string) => (
        <>
            {label}
            <Button
                variant="ghost"
                size="icon"
                aria-label={`Sort by ${label.toLowerCase()}`}
                onClick={() => handleSortChange(column)}
                className="ml-1"
            >
                {sortState.column === column && sortState.direction === 'asc' && <ArrowUp />}
                {sortState.column === column && sortState.direction === 'desc' && <ArrowDown />}
                {sortState.column !== column && <ArrowDownUp />}
            </Button>
        </>
    );

    // Sorts logs based on current sort state
    const sortedActionLogs = (() => {
        if (sortState.column === null || sortState.direction === null) {
            return actionLogs;
        }

        return [...actionLogs].sort((a, b) => {
            const direction = sortState.direction === 'asc' ? 1 : -1;

            switch (sortState.column) {
                case 'dueDate':
                    if (!a.actionby_date && !b.actionby_date) return 0;
                    if (!a.actionby_date) return direction;
                    if (!b.actionby_date) return -direction;

                    const dateA = new Date(a.actionby_date).getTime();
                    const dateB = new Date(b.actionby_date).getTime();

                    return (dateA - dateB) * direction;

                case 'status':
                    const statusA = a.status?.name || '';
                    const statusB = b.status?.name || '';

                    // Uses statusProgression to determine the sorting order
                    const priorityA = statusProgression[statusA] || statusProgression.fallback;
                    const priorityB = statusProgression[statusB] || statusProgression.fallback;

                    return (priorityA - priorityB) * direction;

                default:
                    return 0;
            }
        });
    })();

    return (
        <Table className={className}>
            <TableHeader>
                <TableRow>
                    <TableHead aria-label="Actions" />
                    <TableHead className="w-[400px]" aria-label="Task">
                        Task
                    </TableHead>
                    <TableHead aria-label="Due Date">
                        {renderSortButton('dueDate', 'Due Date')}
                    </TableHead>
                    <TableHead aria-label="Status">
                        {renderSortButton('status', 'Status')}
                    </TableHead>
                    <TableHead aria-label="Assigned To">
                        {getAppointeeLabel(otherPartyType)}
                    </TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {sortedActionLogs.map((actionLog) => (
                    <TableRow key={actionLog.id}>
                        <TableCell aria-label="Actions">
                            <Button
                                variant="outline"
                                size="icon"
                                type="button"
                                title="Task Card"
                                aria-label="Open task card"
                                className="shrink-0"
                                onClick={() => {
                                    router.reload({
                                        data: { task: actionLog.id },
                                        replace: true,
                                    });
                                }}
                            >
                                <Dock />
                            </Button>
                        </TableCell>
                        <TableCell aria-label={`Action: ${actionLog.action}`}>
                            {actionLog.action}
                        </TableCell>
                        <TableCell
                            className={clsx({
                                'text-red-500': isDueDatePast(
                                    actionLog.actionby_date,
                                ),
                            })}
                            aria-label={`Due date: ${formatDateString(actionLog.actionby_date)}`}
                        >
                            {formatDateString(actionLog.actionby_date)}
                        </TableCell>
                        <TableCell
                            aria-label={`Status: ${actionLog.status.name}`}
                        >
                            {actionLog.status.name}
                        </TableCell>
                        <TableCell
                            aria-label={`${getAppointeeLabel(otherPartyType)}: ${actionLog[otherPartyType]?.display_name}`}
                        >
                            {actionLog[otherPartyType]?.display_name}
                        </TableCell>
                    </TableRow>
                ))}
            </TableBody>
        </Table>
    );
};

export default ActionsTable;
