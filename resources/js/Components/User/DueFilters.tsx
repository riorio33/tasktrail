import { Button } from '@/Components/ui/button';
import { DueFilter } from './ProjectActions';

type DueFiltersProps = {
    dueFilter: DueFilter;
    setDueFilter: React.Dispatch<React.SetStateAction<DueFilter>>;
};
const DueFilters = ({ dueFilter, setDueFilter }: DueFiltersProps) => {
    return (
        <div className="flex items-center gap-2">
            <div className="font-semibold">Due within:</div>
            <Button
                onClick={() => {
                    if (dueFilter === '7d') {
                        setDueFilter(null);
                    } else {
                        setDueFilter('7d');
                    }
                }}
                variant={dueFilter === '7d' ? 'default' : 'secondary'}
            >
                7d
            </Button>
            <Button
                onClick={() => {
                    if (dueFilter === '30d') {
                        setDueFilter(null);
                    } else {
                        setDueFilter('30d');
                    }
                }}
                variant={dueFilter === '30d' ? 'default' : 'secondary'}
            >
                30d
            </Button>
            <Button
                onClick={() => {
                    if (dueFilter === '90d') {
                        setDueFilter(null);
                    } else {
                        setDueFilter('90d');
                    }
                }}
                variant={dueFilter === '90d' ? 'default' : 'secondary'}
            >
                90d
            </Button>
        </div>
    );
};

export default DueFilters;
