import { Button } from '@/Components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/Components/ui/popover';
import { Table } from '@tanstack/react-table';
import { Checkbox } from '@/Components/ui/checkbox';
import { Label } from '@/Components/ui/label';
import { Separator } from '@/Components/ui/separator';

type TableSettingsProps<TData> = {
    table: Table<TData>;
};

const TableSettings = <TData,>({ table }: TableSettingsProps<TData>) => {
    const compulsaryColumnIds = ['indentColumn', 'select']

    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline">Hide / Show Columns</Button>
            </PopoverTrigger>

            <PopoverContent className="flex flex-col gap-1">
                <div className="flex items-center gap-2">
                    <Checkbox
                        id="toggleAll"
                        onCheckedChange={() => table.toggleAllColumnsVisible()}
                        checked={table.getIsAllColumnsVisible()}
                    />
                    <Label htmlFor="toggleAll">Toggle All</Label>
                </div>
                <Separator orientation="horizontal" className="my-1" />
                {table
                    .getAllLeafColumns()
                    .filter((col: { id: string }) => !compulsaryColumnIds.includes(col.id))
                    .map((column) => (
                        <div
                            key={column.id}
                            className="flex items-center gap-2"
                        >
                            <Checkbox
                                onCheckedChange={() =>
                                    column.toggleVisibility()
                                }
                                checked={column.getIsVisible()}
                                id={column.id}
                            />
                            <Label htmlFor={column.id}>
                                {column.columnDef.header?.toString()}
                            </Label>
                        </div>
                    ))}
            </PopoverContent>
        </Popover>
    );
};

export default TableSettings;
