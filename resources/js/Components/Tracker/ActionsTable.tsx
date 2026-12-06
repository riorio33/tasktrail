import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from 'react';

// APIs
import createTaskLevelTree from '@/utils/createTaskLevelTree';
import { generateNodeIndex } from '@/utils/generateNodeIndex';
import isWithinDateRange from '@/utils/isWithinDateRange';
import { mutateBulk } from '@/utils/mutateTable';
import { useAssigneeFrequencyByDiscipline } from '@/utils/useAssigneeFrequencyByDiscipline';
import { usePage } from '@inertiajs/react';
import {
    ColumnDef,
    ColumnFiltersState,
    createColumnHelper,
    ExpandedState,
    FilterFn,
    flexRender,
    getCoreRowModel,
    getExpandedRowModel,
    getFacetedRowModel,
    getFacetedUniqueValues,
    getFilteredRowModel,
    getGroupedRowModel,
    getSortedRowModel,
    Row,
    RowData,
    useReactTable,
    VisibilityState,
} from '@tanstack/react-table';
import { useWindowVirtualizer } from '@tanstack/react-virtual';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';
import { toast } from 'sonner';
import {
    ActionLog,
    Project,
    Stage,
    Status,
    TaskLevel,
} from '@/types/projects';
import { Checkbox } from '@/Components/ui/checkbox';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/Components/ui/table';
import ActionCardCell from './ActionCardCell';
import ActionsTableDate from './ActionsTableDate';
import ActionsTableRowActions from './ActionsTableRowActions';
import ActionsTableStaff from './ActionsTableStaff';
import AddActionsBlock from './AddActionsBlock';
import Category from './CellRenderers/Category';
import DisciplineCell from './CellRenderers/Discipline';
import Priority from './CellRenderers/Priority';
import StageCell from './CellRenderers/Stage';
import TaskLevelCell from './CellRenderers/TaskLevelCell';
import TaskPlanStatus from './CellRenderers/TaskPlanStatus';
import TaskStatus from './CellRenderers/TaskStatus';
import TextCell from './CellRenderers/TextCell';
import CopyTasks from './CopyTasks';
import DeleteTasks from './DeleteTasks';
import DisciplineFilters from './DisciplineFilters';
import ExpandCollapseAllButton from './ExpandCollapseAllButton';
import HeaderContent from './HeaderContent';
import MarkdownCell from './MarkdownCell';
import ResizeHandle from './ResizeHandle';
import StageBlocks from './StageBlocks';
import TableActionButtons from './TableActionButtons';
import TableConfigurationMenu from './TableConfigurationMenu';
import TableSettings from './TableSettings';

const columnHelper = createColumnHelper<ActionLog>();

type ActionsTableProps = {
    data: Project;
    statusData: Status[];
    taskLevelData: TaskLevel[];
};

declare module '@tanstack/react-table' {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    interface ColumnMeta<TData extends RowData, TValue> {
        filterVariant?: 'text' | 'date' | 'select';
        filterOptions?: string[];
    }
    interface FilterFns {
        isWithinDateRange: FilterFn<unknown>;
    }

    interface TableMeta<TData extends RowData> {
        handleMutation: (data: Partial<ActionLog>, id: number) => void;
    }
}
function isValidRow(row: Row<ActionLog>) {
    const isGroupingRow = row.groupingColumnId !== undefined;
    if (
        isGroupingRow &&
        (row.groupingValue === undefined || row.groupingValue === 'undefined')
    )
        return false;
    return true;
}

export const priorityOrder: string[] = ['Low', 'Medium', 'High'];

const ActionsTable = ({
    data,
    statusData,
    taskLevelData,
}: ActionsTableProps) => {
    const { amIPm } = usePage().props as unknown as {
        amIPm: boolean;
        projectCode: string;
    };

    const priorityOrder: string[] = ['Low', 'Medium', 'High'];

    const sortingItems = (rowA: Row<ActionLog>, rowB: Row<ActionLog>) => {
        const a = priorityOrder.indexOf(String(rowA.getValue('Priority')));
        const b = priorityOrder.indexOf(String(rowB.getValue('Priority')));

        return b - a;
    };

    const toastIdRef = useRef<string | number | null>(null);

    const lockedStageIds = useMemo(
        () =>
            data.stages
                .filter((stage) => stage.locked === 1)
                .map(({ id }) => id),
        [data.stages],
    );

    const taskLevelIndexes: { [key: number]: string } = useMemo(() => {
        const tree = createTaskLevelTree(taskLevelData);
        return data.tasklevels.reduce(
            (indexes, tasklevel) => {
                const node = tree.find(tasklevel.id.toString());
                if (node) {
                    indexes[tasklevel.id] = generateNodeIndex(node);
                }
                return indexes;
            },
            {} as { [key: number]: string },
        );
    }, [data.tasklevels, taskLevelData]);

    const columns = useMemo(() => {
        const maxDepth = data.tasklevels.reduce((max, tasklevel) => {
            return Math.max(max, tasklevel.path.split('.').length);
        }, 0);

        const byId = data.tasklevels.reduce(
            (byId: { [key: string]: TaskLevel }, tasklevel) => {
                byId[tasklevel.id] = tasklevel;
                return byId;
            },
            {},
        );
        const columns: ColumnDef<ActionLog, string>[] = [
            {
                id: 'select',
                size: 40,
                header: ({ table }) => {
                    const isSomeRowsSelected = table
                        .getRowModel()
                        .rows.some((row) => row.getIsSelected());
                    return (
                        <div className="flex h-full items-center justify-center px-1">
                            <Checkbox
                                checked={
                                    table.getIsAllRowsSelected() ||
                                    (isSomeRowsSelected
                                        ? 'indeterminate'
                                        : false)
                                }
                                onCheckedChange={() =>
                                    table.toggleAllRowsSelected()
                                }
                            />
                        </div>
                    );
                },
                cell: ({ row }) => {
                    return (
                        <TableCell className="px-0">
                            <div className="flex h-full items-center justify-center px-1">
                                <Checkbox
                                    aria-label="select row"
                                    disabled={!row.getCanSelect()}
                                    checked={
                                        row.getIsSelected() ||
                                        (row.getIsSomeSelected()
                                            ? 'indeterminate'
                                            : false)
                                    }
                                    onCheckedChange={row.getToggleSelectedHandler()}
                                />
                            </div>
                        </TableCell>
                    );
                },
            },
        ];
        for (let level = 0; level < maxDepth; level++) {
            columns.push(
                columnHelper.accessor(
                    (actionLog) => {
                        const tasklevelPath =
                            byId[actionLog.tasklevel_id]?.path;
                        const ancestors = tasklevelPath.split('.');

                        const taskLevelIndex = taskLevelIndexes[
                            actionLog.tasklevel_id
                        ]
                            .split('.')
                            .slice(0, level + 1)
                            .join('.')
                            .concat('.');
                        const name = byId[ancestors[level]]?.name;
                        return name ? taskLevelIndex + ' ' + name : undefined;
                    },
                    {
                        id: `task-level-${level}`,
                        header: `Level ${level + 1}`,
                    },
                ),
            );
        }

        const staticColumns: ColumnDef<ActionLog, string>[] = [
            columnHelper.display({
                id: 'indentColumn',
                header: (cellContext) => (
                    <ExpandCollapseAllButton table={cellContext.table} />
                ),
                size: 15,
                enableResizing: false,
                cell: (cellContext) => {
                    const isGroupingRow =
                        cellContext.row.groupingColumnId !== undefined;

                    if (isGroupingRow) {
                        // For grouping rows, render nothing (will be handled by the grouping row rendering logic)
                        return null;
                    }

                    // For regular rows, render the ActionCardCell
                    return (
                        <ActionCardCell
                            stageIsLocked={lockedStageIds.includes(
                                cellContext.row.original.stage_id,
                            )}
                            actionLog={cellContext.row.original}
                        />
                    );
                },
            }),
            columnHelper.accessor(
                (rowData) => {
                    const taskLevelIndex =
                        taskLevelIndexes[rowData.tasklevel_id];
                    const name = byId[rowData.tasklevel_id]?.name ?? '';
                    return name ? taskLevelIndex + ' ' + name : '';
                },
                {
                    id: 'taskLevel',
                    header: 'Task Level',
                    size: 200,
                    cell: (cellContext) => {
                        const taskLevel =
                            byId[cellContext.row.original.tasklevel_id];
                        return (
                            <TaskLevelCell
                                actionLogId={cellContext.row.original.id}
                                taskLevels={taskLevelData}
                                defaultTaskLevel={taskLevel}
                                stageIsLocked={lockedStageIds.includes(
                                    cellContext.row.original.stage_id,
                                )}
                                taskLevelIndexes={taskLevelIndexes}
                            />
                        );
                    },
                },
            ),
            columnHelper.accessor('action', {
                header: 'Task',
                cell: (cellContext) => (
                    <TextCell
                        stageIsLocked={lockedStageIds.includes(
                            cellContext.row.original.stage_id,
                        )}
                        id={cellContext.row.original.id}
                        key={cellContext.row.original.action}
                        onMutate={
                            cellContext.table.options.meta!.handleMutation
                        }
                        fieldName="action"
                        initialValue={cellContext.cell.getValue()}
                    />
                ),
            }),
            columnHelper.accessor(
                (rowData) =>
                    data?.stages.find((stage) => stage.id == rowData.stage_id)
                        ?.title as string,
                {
                    header: 'Stage',
                    filterFn: 'arrIncludesSome',
                    meta: { filterVariant: 'select' },
                    cell: (cellContext) => (
                        <StageCell
                            cellContext={cellContext}
                            onMutate={
                                cellContext.table.options.meta!.handleMutation
                            }
                        />
                    ),
                },
            ),
            columnHelper.accessor(
                (actionLog) => actionLog.discipline?.title ?? '',
                {
                    header: 'Discipline',
                    filterFn: 'arrIncludesSome',
                    meta: { filterVariant: 'select' },
                    cell: (cellContext) => (
                        <DisciplineCell
                            key={cellContext.row.original.discipline?.id}
                            stageIsLocked={lockedStageIds.includes(
                                cellContext.row.original.stage_id,
                            )}
                            onMutate={
                                cellContext.table.options.meta!.handleMutation
                            }
                            projectDisciplines={data.project_disciplines}
                            discipline={cellContext.row.original.discipline}
                            id={cellContext.row.original.id}
                        />
                    ),
                },
            ),
            columnHelper.accessor(({ category }) => category as string, {
                header: 'Category',
                filterFn: 'arrIncludesSome',
                meta: { filterVariant: 'select' },
                cell: (cellContext) => (
                    <Category
                        key={cellContext.row.original.category}
                        category={cellContext.row.original.category}
                        id={cellContext.row.original.id}
                        onMutate={
                            cellContext.table.options.meta!.handleMutation
                        }
                        stageIsLocked={lockedStageIds.includes(
                            cellContext.row.original.stage_id,
                        )}
                    />
                ),
            }),
            columnHelper.accessor('response', {
                header: 'Description',
                filterFn: 'includesString',
                cell: (cellContext) => (
                    <MarkdownCell
                        id={cellContext.row.original.id}
                        key={cellContext.cell.getValue()}
                        stageIsLocked={lockedStageIds.includes(
                            cellContext.row.original.stage_id,
                        )}
                        onMutate={
                            cellContext.table.options.meta!.handleMutation
                        }
                        defaultValue={cellContext.cell.getValue()}
                        fieldName="response"
                        width={cellContext.column.getSize()}
                    />
                ),
            }),
            columnHelper.accessor('comment', {
                header: 'Task Plan',
                filterFn: 'includesString',
                cell: (cellContext) => (
                    <MarkdownCell
                        id={cellContext.row.original.id}
                        key={cellContext.cell.getValue()}
                        stageIsLocked={lockedStageIds.includes(
                            cellContext.row.original.stage_id,
                        )}
                        onMutate={
                            cellContext.table.options.meta!.handleMutation
                        }
                        defaultValue={cellContext.cell.getValue()}
                        fieldName="comment"
                        width={cellContext.column.getSize()}
                    />
                ),
            }),
            columnHelper.accessor(
                ({ assignee }) => assignee?.display_name ?? '',
                {
                    header: 'Assigned to',
                    filterFn: 'arrIncludesSome',
                    meta: { filterVariant: 'select' },
                    size: 240,
                    cell: (cellContext) => {
                        return (
                            <ActionsTableStaff
                                fieldName="assignee"
                                id={cellContext.row.original.id}
                                stageIsLocked={lockedStageIds.includes(
                                    cellContext.row.original.stage_id,
                                )}
                                directoryId={
                                    cellContext.row.original.assignee?.directory_id
                                }
                                onMutate={
                                    cellContext.table.options.meta!
                                        .handleMutation
                                }
                                disciplineId={
                                    cellContext.row.original.discipline?.id ||
                                    '__general__'
                                }
                                assigneeFrequencyByDiscipline={
                                    assigneeFrequencyByDiscipline
                                }
                            />
                        );
                    },
                },
            ),
            columnHelper.accessor(
                ({ checker }) => checker?.display_name ?? '',
                {
                    header: 'Reviewer',
                    filterFn: 'arrIncludesSome',
                    meta: { filterVariant: 'select' },
                    size: 240,
                    cell: (cellContext) => {
                        return (
                            <ActionsTableStaff
                                fieldName="checker"
                                id={cellContext.row.original.id}
                                stageIsLocked={lockedStageIds.includes(
                                    cellContext.row.original.stage_id,
                                )}
                                directoryId={
                                    cellContext.row.original.checker?.directory_id
                                }
                                onMutate={
                                    cellContext.table.options.meta!
                                        .handleMutation
                                }
                                disciplineId={
                                    cellContext.row.original.discipline?.id ||
                                    '__general__'
                                }
                                assigneeFrequencyByDiscipline={
                                    assigneeFrequencyByDiscipline
                                }
                            />
                        );
                    },
                },
            ),
            columnHelper.accessor('raised_date', {
                header: 'Date Raised',
                meta: { filterVariant: 'date' },
                filterFn: 'isWithinDateRange',
                cell: (cellContext) => (
                    <ActionsTableDate
                        id={cellContext.row.original.id}
                        key={cellContext.row.original.raised_date}
                        stageIsLocked={lockedStageIds.includes(
                            cellContext.row.original.stage_id,
                        )}
                        initialValue={cellContext.cell.getValue()}
                        fieldName="raised_date"
                        onMutate={
                            cellContext.table.options.meta!.handleMutation
                        }
                    />
                ),
            }),
            columnHelper.accessor('actionby_date', {
                header: 'Due',
                meta: { filterVariant: 'date' },
                filterFn: 'isWithinDateRange',
                cell: (cellContext) => (
                    <ActionsTableDate
                        id={cellContext.row.original.id}
                        key={cellContext.row.original.actionby_date}
                        stageIsLocked={lockedStageIds.includes(
                            cellContext.row.original.stage_id,
                        )}
                        initialValue={cellContext.cell.getValue()}
                        fieldName="actionby_date"
                        onMutate={
                            cellContext.table.options.meta!.handleMutation
                        }
                    />
                ),
            }),
            columnHelper.accessor('checked_date', {
                header: 'Date reviewed',
                meta: { filterVariant: 'date' },
                filterFn: 'isWithinDateRange',
                cell: (cellContext) => (
                    <ActionsTableDate
                        id={cellContext.row.original.id}
                        key={cellContext.row.original.checked_date}
                        stageIsLocked={lockedStageIds.includes(
                            cellContext.row.original.stage_id,
                        )}
                        initialValue={cellContext.cell.getValue()}
                        fieldName="checked_date"
                        onMutate={
                            cellContext.table.options.meta!.handleMutation
                        }
                    />
                ),
            }),
            columnHelper.accessor('completed_date', {
                header: 'Date completed',
                meta: { filterVariant: 'date' },
                filterFn: 'isWithinDateRange',
                cell: (cellContext) => (
                    <ActionsTableDate
                        id={cellContext.row.original.id}
                        key={cellContext.row.original.completed_date}
                        stageIsLocked={lockedStageIds.includes(
                            cellContext.row.original.stage_id,
                        )}
                        initialValue={cellContext.cell.getValue()}
                        fieldName="completed_date"
                        onMutate={
                            cellContext.table.options.meta!.handleMutation
                        }
                    />
                ),
            }),
            columnHelper.accessor(({ priority }) => priority as string, {
                header: 'Priority',
                filterFn: 'arrIncludesSome',
                meta: { filterVariant: 'select' },
                sortingFn: (rowA, rowB) => {
                    return sortingItems(rowA, rowB);
                },

                cell: (cellContext) => (
                    <Priority
                        key={cellContext.row.original.priority}
                        stageIsLocked={lockedStageIds.includes(
                            cellContext.row.original.stage_id,
                        )}
                        priority={cellContext.row.original.priority}
                        id={cellContext.row.original.id}
                        onMutate={
                            cellContext.table.options.meta!.handleMutation
                        }
                    />
                ),
            }),
            columnHelper.accessor(({ task_plan }) => task_plan as string, {
                header: 'Task Plan Status',
                meta: { filterVariant: 'select' },
                cell: (cellContext) => (
                    <TaskPlanStatus
                        id={cellContext.row.original.id}
                        key={cellContext.row.original.task_plan}
                        taskPlan={cellContext.row.original.task_plan}
                        stageIsLocked={lockedStageIds.includes(
                            cellContext.row.original.stage_id,
                        )}
                        onMutate={
                            cellContext.table.options.meta!.handleMutation
                        }
                    />
                ),
            }),
            columnHelper.accessor(
                ({ status_id }) =>
                    statusData.find((status) => status.id === status_id)?.name,
                {
                    header: 'Task Status',
                    filterFn: 'arrIncludesSome',
                    meta: {
                        filterVariant: 'select',
                        filterOptions: statusData.map(({ name }) => name),
                    },
                    cell: (cellContext) => {
                        const {
                            status_id,
                            completed_date,
                            checked_date,
                            checker,
                            assignee,
                            id,
                        } = cellContext.row.original;
                        return (
                            <TaskStatus
                                id={id}
                                key={status_id}
                                status_id={status_id}
                                completed_date={completed_date}
                                checked_date={checked_date}
                                hasAssignee={!!assignee}
                                hasChecker={!!checker}
                                stageIsLocked={lockedStageIds.includes(
                                    cellContext.row.original.stage_id,
                                )}
                                amIPm={amIPm}
                                statusData={statusData}
                                onMutate={
                                    cellContext.table.options.meta!
                                        .handleMutation
                                }
                            />
                        );
                    },
                },
            ),
            columnHelper.accessor('filepath', {
                header: 'Filepath & Comments',
                cell: (cellContext) => (
                    <MarkdownCell
                        id={cellContext.row.original.id}
                        key={cellContext.cell.getValue()}
                        stageIsLocked={lockedStageIds.includes(
                            cellContext.row.original.stage_id,
                        )}
                        onMutate={
                            cellContext.table.options.meta!.handleMutation
                        }
                        defaultValue={cellContext.cell.getValue()}
                        fieldName="filepath"
                        width={cellContext.column.getSize()}
                    />
                ),
            }),
            columnHelper.display({
                id: 'actions',
                header: 'Actions',
                enableSorting: false,
                cell: (cellContext) => (
                    <ActionsTableRowActions cellContext={cellContext} />
                ),
                minSize: 70,
                size: 70,
                maxSize: 70,
            }),
        ];

        return [
            staticColumns[0],
            columnHelper.accessor(({ id }) => id.toString(), {
                header: 'ID',
            }),
            ...columns,
            ...staticColumns.slice(1),
        ];
    }, [
        taskLevelIndexes,
        data.tasklevels,
        statusData,
        taskLevelData,
        lockedStageIds,
        amIPm,
        data.project_disciplines,
        data.stages,
    ]);

    const taskLevelColIds = useMemo(
        () =>
            columns
                .filter(({ id }) => id?.includes('task-level-'))
                .map(({ id }) => id!),
        [columns],
    );

    const defaultInitialState = useMemo(() => {
        let initialFilters: ColumnFiltersState = [
            {
                id: 'Task Status',
                value: statusData
                    .filter(({ name }) => name.toLowerCase() !== 'completed')
                    .map(({ name }) => name),
            },
        ];
        const params = new URLSearchParams(window.location.search);
        const discipline = params.get('discipline');
        if (discipline) {
            initialFilters = [
                ...initialFilters,
                { id: 'Discipline', value: discipline.split(',') },
            ];
        }

        return {
            expanded: true as ExpandedState,
            grouping: taskLevelColIds,
            columnVisibility: taskLevelColIds.reduce<VisibilityState>(
                (visibility, colId) => {
                    visibility[colId] = false;
                    return visibility;
                },
                {
                    taskLevel: false,
                    raised_date: false,
                    completed_date: false,
                    checked_date: false,
                    ID: false,
                },
            ),
            columnFilters: initialFilters,
            rowSelection: {},
        };
    }, []);

    const [rowSelection, setRowSelection] = React.useState(
        defaultInitialState.rowSelection,
    );
    const [colVisibility, setColVisibility] = React.useState<VisibilityState>(
        defaultInitialState.columnVisibility,
    );

    useEffect(() => {
        setColVisibility((prev) => {
            const newVisibility = { ...prev };
            taskLevelColIds.forEach((colId) => {
                if (!newVisibility[colId]) {
                    newVisibility[colId] = false;
                }
            });
            return newVisibility;
        });
    }, [taskLevelColIds, setColVisibility]);

    const [filters, setFilters] = useState<ColumnFiltersState>(
        defaultInitialState.columnFilters,
    );

    useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        params.set(
            'discipline',
            filters
                .filter((f) => f.id === 'Discipline')
                .map((f) => f.value)
                .join(','),
        );
        window.history.replaceState(
            {},
            '',
            `${window.location.pathname}?${params}`,
        );
    }, [filters]);

    const table = useReactTable({
        data: data.action_logs,
        getRowId: (row) => row.id.toString(),
        defaultColumn: {
            cell: (cellContext) => (
                <TableCell>{cellContext.cell.getValue() as string}</TableCell>
            ),
        },
        enableRowSelection: isValidRow,
        columnResizeMode: 'onChange',
        columns,
        state: {
            stages: data?.stages,
            grouping: taskLevelColIds,
            columnFilters: filters,
            columnVisibility: colVisibility,
            rowSelection,
        },
        initialState: {
            expanded: defaultInitialState.expanded,
        },
        filterFns: {
            isWithinDateRange,
        },
        groupedColumnMode: false,
        onColumnVisibilityChange: setColVisibility,
        onColumnFiltersChange: setFilters,
        onRowSelectionChange: (updater) => {
            setRowSelection((prev) => {
                // ensures that grouping rows are always in the correct selected state
                // reflecting the selected state of their subrows
                const next =
                    typeof updater === 'function' ? updater(prev) : updater;
                const { rows } = table.getRowModel();
                const orderedRows = [...rows].sort((a, b) => b.depth - a.depth);
                orderedRows.forEach((row) => {
                    next[row.id] = row.subRows?.length
                        ? row.subRows.every(({ id }) => next[id])
                        : next[row.id];
                    if (next[row.id] === false || next[row.id] === undefined)
                        delete next[row.id];
                });
                return next;
            });
        },
        onStateChange: (updater) => {
            const newState =
                typeof updater === 'function'
                    ? updater(table.getState())
                    : updater;
            setColVisibility((prev) => newState.columnVisibility ?? prev);
            setFilters(newState.columnFilters ?? []);
        },
        getExpandedRowModel: getExpandedRowModel(),
        getGroupedRowModel: getGroupedRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getFacetedRowModel: getFacetedRowModel(),
        getFacetedUniqueValues: getFacetedUniqueValues(),
        autoResetExpanded: false,
    });

    const handleMutation = useCallback(
        (data: Partial<ActionLog>, id: number) => {
            const { rowsById, rows } = table.getSelectedRowModel();
            const isRowSelected = rowsById[id]?.getIsSelected();

            const dataArray = isRowSelected
                ? rows.map(({ id }) => ({ id: parseInt(id), ...data }))
                : [{ id, ...data }];

            mutateBulk(dataArray);
        },
        [table.getSelectedRowModel],
    );

    table.setOptions((prev) => ({
        ...prev,
        meta: { ...prev.meta, handleMutation },
    }));

    // Effect to manage the persistent toast based on selection count
    useEffect(() => {
        const selectedCount = table.getSelectedRowModel().rows.length;

        if (selectedCount > 1) {
            // Show or update the toast
            if (toastIdRef.current) {
                // Update existing toast
                toast.dismiss(toastIdRef.current);
            }

            toastIdRef.current = toast(`${selectedCount} rows selected`, {
                duration: Infinity,
                position: 'bottom-right',
                dismissible: false,
                icon: <Info className="text-amber-600" />,
            });
        } else {
            // Dismiss the toast if selection count is 1 or 0
            if (toastIdRef.current) {
                toast.dismiss(toastIdRef.current);
                toastIdRef.current = null;
            }
        }

        // Cleanup function to dismiss the toast when component unmounts
        return () => {
            if (toastIdRef.current) {
                toast.dismiss(toastIdRef.current);
            }
        };
    }, [rowSelection]);

    const tableContainerRef = React.useRef<HTMLDivElement>(null);
    const rows = table.getRowModel().rows.filter(isValidRow);

    const virtualizer = useWindowVirtualizer({
        count: rows.length,
        estimateSize: () => 35,
        overscan: 8,
        getItemKey: (index) => rows[index].id,
        scrollMargin: tableContainerRef.current?.offsetTop ?? 0,
    });
    const virtualRows = virtualizer.getVirtualItems();
    const endPadding = virtualRows[0]?.start - virtualizer.options.scrollMargin;

    const disciplineFilter = filters.find(
        (filter) => filter.id === 'Discipline',
    );
    const tableSize = virtualizer.getTotalSize() + 50;

    const assigneeFrequencyByDiscipline = useAssigneeFrequencyByDiscipline(
        data?.action_logs,
    );

    const [searchState, setSearchState] = useState({
        stage_id: 0,
        staff_id: 0,
        status_id: 0,
        completed: '',
    });

    return (
        <>
            <StageBlocks
                statuses={statusData}
                stages={data.stages}
                actionLogs={data.action_logs}
                searchState={searchState}
                setSearchState={setSearchState}
                disciplineFilter={disciplineFilter}
            />
            <AddActionsBlock
                searchState={searchState}
                stages={data.stages}
                taskLevelData={taskLevelData}
                taskLevelIndexes={taskLevelIndexes}
            />
            <div className="flex w-full gap-4 px-4 pb-2">
                <DisciplineFilters
                    project_disciplines={data.project_disciplines}
                    disciplineFilter={disciplineFilter}
                    setFilters={setFilters}
                />
                <CopyTasks
                    selectedRows={table.getSelectedRowModel().flatRows}
                />
                <DeleteTasks
                    selectedRows={table.getSelectedRowModel().flatRows}
                />
                <TableSettings table={table} />
                <TableActionButtons />
                <TableConfigurationMenu
                    table={table}
                    defaultInitialState={defaultInitialState}
                />
            </div>

            <div
                ref={tableContainerRef}
                style={{ height: tableSize }}
                className="max-w-full overflow-auto"
            >
                <Table
                    className="h-full [&_td]:border-r"
                    style={{ borderCollapse: 'separate', borderSpacing: 0 }}
                >
                    <TableHeader>
                        {table.getHeaderGroups().map((headerGroup) => (
                            <TableRow key={headerGroup.id}>
                                {headerGroup.headers.map((header) => {
                                    return (
                                        <TableHead
                                            key={header.id}
                                            style={{
                                                minWidth: header.getSize(),
                                                width: header.getSize(),
                                                maxWidth: header.getSize(),
                                                verticalAlign: 'top',
                                                position: 'sticky',
                                                top: 0,
                                                background: 'white',
                                                zIndex: 1,
                                            }}
                                            className="[&:has([role=checkbox])]:pl-0"
                                        >
                                            <HeaderContent header={header} />
                                            <ResizeHandle
                                                isResizing={header.column.getIsResizing()}
                                                resizeDirection={
                                                    table.options
                                                        .columnResizeDirection
                                                }
                                                resetSize={
                                                    header.column.resetSize
                                                }
                                                resizeHandler={header.getResizeHandler()}
                                            />
                                        </TableHead>
                                    );
                                })}
                            </TableRow>
                        ))}
                    </TableHeader>
                    <TableBody>
                        {virtualRows.map((virtualRow) => {
                            const row = rows[virtualRow.index];
                            const stageIsLocked = lockedStageIds.includes(
                                row.original.stage_id,
                            );

                            const isGroupingRow =
                                row.groupingColumnId !== undefined;

                            const gap =
                                virtualRow.start - (virtualRows[0]?.start ?? 0);
                            const offset =
                                virtualRow.start -
                                gap -
                                virtualizer.options.scrollMargin;
                            const height = virtualRow.size;
                            return isGroupingRow ? (
                                <TableRow
                                    key={virtualRow.key}
                                    ref={virtualizer.measureElement}
                                    data-index={virtualRow.index}
                                    onClick={() => {
                                        row.subRows.forEach(
                                            function toggleExpandEmptyGroupingRow(
                                                subRow,
                                            ) {
                                                if (
                                                    subRow.getIsGrouped() &&
                                                    subRow.groupingValue ===
                                                        'undefined'
                                                ) {
                                                    subRow.toggleExpanded();
                                                    subRow.subRows.forEach(
                                                        toggleExpandEmptyGroupingRow,
                                                    );
                                                }
                                            },
                                        );
                                        row.toggleExpanded();
                                    }}
                                    style={{
                                        cursor: row.getCanExpand()
                                            ? 'pointer'
                                            : 'normal',
                                        backgroundColor: `RGB(201, 190, 157, ${
                                            1 - row.depth / 4
                                        })`,
                                        height: `${height}px`,
                                        transform: `translateY(${offset}px)`,
                                    }}
                                >
                                    <TableCell>
                                        {row.getIsExpanded() ? (
                                            <ChevronUp className="cursor-pointer self-center" />
                                        ) : (
                                            <ChevronDown className="cursor-pointer self-center" />
                                        )}
                                    </TableCell>
                                    <TableCell className="px-0">
                                        <div className="flex h-full items-center justify-center px-1">
                                            <Checkbox
                                                aria-label="select child rows"
                                                disabled={!row.getCanSelect()}
                                                checked={
                                                    row.getIsAllSubRowsSelected() ||
                                                    (row.getIsSomeSelected()
                                                        ? 'indeterminate'
                                                        : false)
                                                }
                                                onClick={(event) =>
                                                    event.stopPropagation()
                                                }
                                                onCheckedChange={row.getToggleSelectedHandler()}
                                            />
                                        </div>
                                    </TableCell>
                                    <TableCell
                                        colSpan={
                                            row.getVisibleCells().length - 2
                                        }
                                        style={{
                                            paddingLeft:
                                                row.depth * 20 || undefined,
                                        }}
                                    >
                                        {row.groupingValue as string}
                                    </TableCell>
                                </TableRow>
                            ) : (
                                <TableRow
                                    key={virtualRow.key}
                                    className={`${virtualRow.index % 2 === 0 ? 'bg-gray-100' : ''} ${
                                        row.getIsSelected() &&
                                        table.getSelectedRowModel().rows
                                            .length > 1
                                            ? 'multi-selected'
                                            : ''
                                    }`}
                                    ref={virtualizer.measureElement}
                                    data-index={virtualRow.index}
                                    style={{
                                        backgroundColor: stageIsLocked
                                            ? 'lightgray'
                                            : '',
                                        opacity: stageIsLocked ? '0.5' : '1',
                                        height: `${height}px`,
                                        transform: `translateY(${offset}px)`,
                                    }}
                                >
                                    {row.getVisibleCells().map((cell) => {
                                        if (
                                            typeof cell.column.columnDef
                                                .cell === 'function'
                                        ) {
                                            return (
                                                <React.Fragment key={cell.id}>
                                                    {cell.column.columnDef.cell(
                                                        cell.getContext(),
                                                    )}
                                                </React.Fragment>
                                            );
                                        }
                                        return (
                                            <React.Fragment key={cell.id}>
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext(),
                                                )}
                                            </React.Fragment>
                                        );
                                    })}
                                </TableRow>
                            );
                        })}
                        <TableRow>
                            <TableCell
                                className={`border-b-0 p-${endPadding}`}
                            ></TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </div>
        </>
    );
};

declare module '@tanstack/react-table' {
    interface TableState {
        stages: Stage[];
    }
}

export default ActionsTable;
