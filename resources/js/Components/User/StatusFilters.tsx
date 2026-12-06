import { Status } from '@/types/projects';
import { Button } from '@/Components/ui/button';
import { StatusFilter } from './ProjectActions';

type StatusFiltersProps = {
    statuses: Status[];
    statusFilter: StatusFilter;
    setStatusFilter: React.Dispatch<React.SetStateAction<StatusFilter>>;
};
const StatusFilters = ({
    statuses,
    statusFilter,
    setStatusFilter,
}: StatusFiltersProps) => {
    return (
        <div className="flex items-center gap-2">
            <div className="font-semibold">Status:</div>
            <Button
                onClick={() => setStatusFilter(null)}
                variant={!statusFilter ? 'default' : 'secondary'}
                className="mr-4"
            >
                All
            </Button>
            {statuses.map((status) => (
                <Button
                    key={status.id}
                    onClick={() =>
                        setStatusFilter((prev) => {
                            if (prev === null) return [status.id];
                            if (prev.includes(status.id)) {
                                return prev.filter((id) => id !== status.id);
                            } else {
                                return [...prev, status.id];
                            }
                        })
                    }
                    variant={
                        statusFilter?.includes(status.id)
                            ? 'default'
                            : 'secondary'
                    }
                >
                    {status.name}
                </Button>
            ))}
        </div>
    );
};

export default StatusFilters;
