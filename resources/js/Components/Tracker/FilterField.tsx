import { Column } from '@tanstack/react-table';
import { Input } from '@/Components/ui/input';
import DateRangeFilter from './DateRangeFilter';
import MultiSelectFilter from './MultiSelectFilter';

const FilterField = <TData, TValue>({
    column,
}: {
    column: Column<TData, TValue>;
}) => {
    if (column.columnDef.meta?.filterVariant === 'select') {
        return <MultiSelectFilter column={column} />;
    }
    if (column.columnDef.meta?.filterVariant === 'date') {
        return <DateRangeFilter column={column} />;
    }
    return (
        <Input
            style={{ maxWidth: '80%', marginTop: 8 }}
            value={(column.getFilterValue() ?? '') as string}
            onChange={(e) => column.setFilterValue(e.target.value)}
            placeholder="Filter"
        />
    );
};

export default FilterField;
