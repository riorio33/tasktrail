import { Button } from '@/Components/ui/button';
import { RoleFilter } from './ProjectActions';

type RoleFiltersProps = {
    roleFilter: RoleFilter | null;
    setRoleFilter: React.Dispatch<React.SetStateAction<RoleFilter | null>>;
};
const RoleFilters = ({ roleFilter, setRoleFilter }: RoleFiltersProps) => {
    return (
        <div className="flex items-center gap-2">
            <div className="font-semibold">Role:</div>
            <Button
                onClick={() => {
                    if (roleFilter === 'Assignee') {
                        setRoleFilter(null);
                    } else {
                        setRoleFilter('Assignee');
                    }
                }}
                variant={roleFilter === 'Assignee' ? 'default' : 'secondary'}
            >
                Assignee
            </Button>
            <Button
                onClick={() => {
                    if (roleFilter === 'Checker') {
                        setRoleFilter(null);
                    } else {
                        setRoleFilter('Checker');
                    }
                }}
                variant={roleFilter === 'Checker' ? 'default' : 'secondary'}
            >
                Reviewer
            </Button>
        </div>
    );
};

export default RoleFilters;
