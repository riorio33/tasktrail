import { ActionLog } from '@/types/projects';
import { router } from '@inertiajs/react';
import { Row } from '@tanstack/react-table';
import { toast } from 'sonner';
import { Button } from '@/Components/ui/button';

type CopyTasksProps = {
    selectedRows: Row<ActionLog>[];
};

const CopyTasks = ({ selectedRows }: CopyTasksProps) => {
    return (
        <Button
            disabled={!selectedRows.length}
            onClick={() =>
                router.post(
                    route('tasktrail.actionlog.storeBulk'),
                    {
                        actionLogs: selectedRows.map(
                            ({ original }) => original,
                        ),
                    },
                    {
                        onError: (errors) => {
                            toast.error(Object.values(errors)?.[0]);
                        },
                        async: true,
                        preserveScroll: true,
                    },
                )
            }
        >
            Copy Tasks
        </Button>
    );
};

export default CopyTasks;
