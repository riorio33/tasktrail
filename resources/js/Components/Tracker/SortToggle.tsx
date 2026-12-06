import { Button } from '@/Components/ui/button';
import { ArrowDownUp, MoveUp } from 'lucide-react';

type SortToggleProps = {
    sortDirection: 'asc' | 'desc' | false;
    handleSortToggle?: (event: unknown) => void;
};

const SortToggle = ({ sortDirection, handleSortToggle }: SortToggleProps) => {
    const asc = sortDirection === 'asc';
    const desc = sortDirection === 'desc';
    return (
        <Button
            type="button"
            variant="ghost"
            aria-label={`Sorting by ${asc ? 'ascending' : desc ? 'descending' : 'default'}`}
            size="icon"
            onClick={handleSortToggle}
            style={{
                color: asc || desc ? '#0F172A' : '#CCC',
                transform: asc
                    ? 'rotate(0deg)'
                    : desc
                      ? 'rotate(180deg)'
                      : undefined,
            }}
        >
            {asc || desc ? <MoveUp /> : <ArrowDownUp />}
        </Button>
    );
};

export default SortToggle;
