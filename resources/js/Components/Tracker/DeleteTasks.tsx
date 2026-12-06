import { ActionLog } from '@/types/projects';
import { router } from '@inertiajs/react';
import { Row } from '@tanstack/react-table';
import { toast } from 'sonner';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/Components/ui/alert-dialog';
import { Button } from '@/Components/ui/button';

type DeleteTasksProps = {
    selectedRows: Row<ActionLog>[];
};

const DeleteTasks = ({ selectedRows }: DeleteTasksProps) => {
    const handleDelete = () => {
        router.delete(route('tasktrail.actionlog.destroyBulk'), {
            data: {
                ids: selectedRows.map(({ original }) => original.id),
            },
            onError: (errors) => {
                toast.error(Object.values(errors)?.[0]);
            },
            onSuccess: () => {
                toast.success('Tasks deleted successfully.');
            },
            async: true,
            preserveScroll: true,
        });
    };

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <Button variant="destructive" disabled={!selectedRows.length}>Delete Tasks</Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently
                        delete the selected tasks from the project database.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" onClick={handleDelete}>
                        Yes, delete permanently
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};

export default DeleteTasks;
