import { Status } from '@/types/projects';
import { Settings2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/Components/ui/button';
import DueFilters from './DueFilters';
import { DueFilter, RoleFilter, StatusFilter } from './ProjectActions';
import RoleFilters from './RoleFilters';
import StatusFilters from './StatusFilters';

type FiltersProps = {
    dueFilter: DueFilter;
    setDueFilter: React.Dispatch<React.SetStateAction<DueFilter>>;
    statusFilter: StatusFilter;
    setStatusFilter: React.Dispatch<React.SetStateAction<StatusFilter>>;
    roleFilter: RoleFilter;
    setRoleFilter: React.Dispatch<React.SetStateAction<RoleFilter>>;
    statuses: Status[];
};

const Filters = ({
    dueFilter,
    setDueFilter,
    statusFilter,
    setStatusFilter,
    roleFilter,
    setRoleFilter,
    statuses,
}: FiltersProps) => {
    const [showFilters, setShowFilters] = useState(false);
    let activeFilterCount = 0;
    if (dueFilter) activeFilterCount++;
    if (statusFilter) activeFilterCount++;
    if (roleFilter) activeFilterCount++;
    return (
        <>
            <div className="flex items-center">
                <Button
                    className="relative"
                    variant="outline"
                    onClick={() => setShowFilters(!showFilters)}
                >
                    <Settings2 />
                    Filters
                    {activeFilterCount > 0 ? (
                        <div className="absolute right-0 top-0 h-4 w-4 -translate-y-1/2 translate-x-1/2 rounded-full bg-gray-700 text-xs text-white">
                            {activeFilterCount}
                        </div>
                    ) : null}
                </Button>
                {activeFilterCount > 0 ? (
                    <Button
                        variant="link"
                        onClick={() => {
                            setDueFilter(null);
                            setStatusFilter(null);
                            setRoleFilter(null);
                            setShowFilters(false);
                        }}
                    >
                        Clear all
                    </Button>
                ) : null}
            </div>
            {showFilters ? (
                <div className="mt-4 rounded-3xl border-2 px-8 py-4">
                    <div className="mb-6 flex w-full">
                        <StatusFilters
                            statuses={statuses}
                            statusFilter={statusFilter}
                            setStatusFilter={setStatusFilter}
                        />
                    </div>
                    <div className="flex w-full gap-8">
                        <DueFilters
                            dueFilter={dueFilter}
                            setDueFilter={setDueFilter}
                        />
                        <RoleFilters
                            roleFilter={roleFilter}
                            setRoleFilter={setRoleFilter}
                        />
                    </div>
                </div>
            ) : null}
        </>
    );
};

export default Filters;
