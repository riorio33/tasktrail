import { Header, flexRender } from '@tanstack/react-table';
import { Filter, FilterX } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/Components/ui/popover';
import FilterField from './FilterField';
import SortToggle from './SortToggle';

type HeaderContentProps<TData, TValue> = {
    header: Header<TData, TValue>;
};

const HeaderContent = <TData, TValue>({
    header,
}: HeaderContentProps<TData, TValue>) => {
    const isFiltered = header.column.getIsFiltered();
    const { column } = header;
    return (
        <>
            <div className="flex h-full items-center">
                <span style={{ flexGrow: 1 }}>
                    {header.isPlaceholder
                        ? null
                        : flexRender(
                            column.columnDef.header,
                            header.getContext(),
                        )}
                </span>
                {column.getCanFilter() ? (
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button
                                style={{
                                    color: isFiltered ? '#B45309' : '#CCC',
                                }}
                                variant="ghost"
                                size="icon"
                                type="button"
                            >
                                {isFiltered ? <FilterX /> : <Filter />}
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent>
                            <FilterField column={header.column} />
                        </PopoverContent>
                    </Popover>
                ) : null}
                {column.getCanSort() ? (
                    <SortToggle
                        sortDirection={column.getIsSorted()}
                        handleSortToggle={column.getToggleSortingHandler()}
                    />
                ) : null}
            </div>
        </>
    );
};

export default HeaderContent;
