import { Column } from '@tanstack/react-table';
import { DatePicker } from '@/Components/ui/datepicker';

const DateRangeFilter = <TData, TValue>({
    column,
}: {
    column: Column<TData, TValue>;
}) => {
    //these transformations are necessary to avoid time zone issues e.g. due to BST
    let minDate = (
        column.getFilterValue() as [Date | null, Date | null] | undefined
    )?.[0];
    minDate = minDate
        ? new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate())
        : undefined;
    let maxDate = (
        column.getFilterValue() as [Date | null, Date | null] | undefined
    )?.[1];
    maxDate = maxDate
        ? new Date(maxDate.getFullYear(), maxDate.getMonth(), maxDate.getDate())
        : undefined;

    return (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            <span>
                <label htmlFor="date-from">From: </label>
                <DatePicker
                    id="date-from"
                    className="w-[240px]"
                    selectedDate={minDate}
                    onDateChange={(value) => {
                        if (value instanceof Date) {
                            column.setFilterValue(
                                (
                                    old: [Date | null, Date | null] | undefined,
                                ) => [value, old?.[1] ?? null],
                            );
                        }
                    }}
                />
            </span>
            <span>
                <label htmlFor="date-to">To: </label>
                <DatePicker
                    id="date-to"
                    className="w-[240px]"
                    selectedDate={maxDate}
                    onDateChange={(value) => {
                        if (value instanceof Date) {
                            column.setFilterValue(
                                (
                                    old: [Date | null, Date | null] | undefined,
                                ) => [old?.[0] ?? null, value],
                            );
                        }
                    }}
                />
            </span>
        </div>
    );
};

export default DateRangeFilter;
