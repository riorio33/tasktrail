import { ActionLog } from '@/types/projects';
import { Table, TableState } from '@tanstack/react-table';
import { EllipsisVertical } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/Components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';

type TableActionButtonsProps = {
    table: Table<ActionLog>;
    defaultInitialState: Partial<TableState>;
};

const serializeTableState = <TData,>(
    saveableState: Partial<TableState>,
    table: Table<TData>,
) => {
    const columnFilters = saveableState.columnFilters?.map((filter) => {
        const columnDef = table.getColumn(filter.id)?.columnDef;
        const filterVariant = columnDef?.meta?.filterVariant;
        if (filterVariant === 'date') {
            const filterValue = filter.value as [Date | null, Date | null];
            return {
                ...filter,
                value: filterValue.map((v: any) => v?.toISOString() ?? null),
            };
        }
        return filter;
    });
    return JSON.stringify({ ...saveableState, columnFilters });
};

const deserializeTableState = <TData,>(
    savedStateJson: string,
    table: Table<TData>,
): Partial<TableState> => {
    const savedState = JSON.parse(savedStateJson) as Partial<TableState>;
    const columnFilters = savedState.columnFilters?.map((filter) => {
        const columnDef = table.getColumn(filter.id)?.columnDef;
        const filterVariant = columnDef?.meta?.filterVariant;
        if (filterVariant === 'date') {
            const filterValue = filter.value as [string | null, string | null];
            return {
                ...filter,
                value: filterValue.map((v: any) => (v ? new Date(v) : null)),
            };
        }
        return filter;
    });
    return { ...savedState, columnFilters };
};

const saveConfiguration = (key: string, table: Table<ActionLog>) => {
    const state = table.getState();
    let {
        stages: _stages,
        rowSelection: _rowSelection,
        ...saveableState
    } = state;
    localStorage.setItem(
        `action-log-table-state`,
        JSON.stringify({ [key]: serializeTableState(saveableState, table) }),
    );
};

const applyConfiguration = (key: string, table: Table<ActionLog>) => {
    let savedStateJson = localStorage.getItem(`action-log-table-state`);
    if (savedStateJson) {
        const savedState = JSON.parse(savedStateJson)[key];
        if (savedState) {
            table.setState((prev) => ({
                ...prev,
                ...deserializeTableState(savedState, table),
            }));
        }
    }
};

const TableConfigurationMenu = ({
    table,
    defaultInitialState,
}: TableActionButtonsProps) => {
    return (
        <>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon">
                        <EllipsisVertical />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="start">
                    <DropdownMenuGroup>
                        <DropdownMenuLabel>Table</DropdownMenuLabel>
                        <DropdownMenuItem
                            onClick={() => {
                                saveConfiguration('default', table);
                                toast.success('Configuration saved');
                            }}
                        >
                            Save Configuration
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => {
                                applyConfiguration('default', table);
                                toast.success('Configuration applied');
                            }}
                        >
                            Apply Saved Configuration
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => {
                                table.setState((prev) => ({
                                    ...prev,
                                    ...defaultInitialState,
                                }));
                            }}
                        >
                            Reset to Default
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            onClick={() => table.resetColumnFilters()}
                        >
                            Clear Filters
                        </DropdownMenuItem>
                    </DropdownMenuGroup>
                </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
};

export default TableConfigurationMenu;
