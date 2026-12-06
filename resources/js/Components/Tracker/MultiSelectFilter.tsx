import { Column } from '@tanstack/react-table';
import { MultiSelect } from '@/Components/ui/multiselect';

const MultiSelectFilter = <TData, TValue>({
    column,
}: {
    column: Column<TData, TValue>;
}) => {
    const filterOptions =
        column.columnDef.meta?.filterOptions ??
        Array.from(column.getFacetedUniqueValues().keys());
    return (
        <MultiSelect
            options={filterOptions.map((value) => ({
                value: value,
                label: value || 'Not allocated',
            }),
        )}
        defaultValue={(column.getFilterValue() as string[]) ?? []}
        onValueChange={(selectedOptions) => {
            column.setFilterValue(selectedOptions);
        }}
    />
);
};

export default MultiSelectFilter;
