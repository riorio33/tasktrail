import { ActionLog } from '@/types/projects';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';

export const mutate = (data: Partial<ActionLog>) => {
    router.patch(route('tasktrail.actionlog.update', data.id), data, {
        async: true,
        preserveScroll: true,
        preserveState: true,
        onError: (errors) => toast.error(Object.values(errors)[0]),
    });
};

export const mutateBulk = (actionLogs: Partial<ActionLog>[]) => {
    router.patch(
        route('tasktrail.actionlog.updateBulk'),
        { actionLogs },
        {
            async: true,
            preserveScroll: true,
            preserveState: true,
            onError: (errors) => {
                toast.error(Object.values(errors)[0]);
            },
        },
    );
};
