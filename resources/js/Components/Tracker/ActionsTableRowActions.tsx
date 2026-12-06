import { Button } from '@/Components/ui/button';
import { ActionLog } from '@/types/projects';
import { router } from '@inertiajs/react';
import { CellContext } from '@tanstack/react-table';
import { Trash } from 'lucide-react';
import React, { useContext } from 'react';
import { ModalContext } from '../../contexts/modalContext';
import { TableCell } from '@/Components/ui/table';

const ActionsTableRowActions = ({
    cellContext,
}: {
    cellContext: CellContext<ActionLog, string>;
}) => {
    const { stages } = cellContext.table.getState();
    const stageIsLocked =
        stages?.find((stage) => stage.id === cellContext.row.original.stage_id)
            ?.locked === 1;
    const { setModal } = useContext(ModalContext);

    return (
        <TableCell className="flex justify-center items-center h-full">
            <Button
                variant="destructive"
                size="icon"
                onClick={() =>
                    setModal({
                        open: true,
                        title: 'Delete Task',
                        text: 'Are you sure you want to permanently delete this task?',
                        onSuccess: () => {
                            router.delete(
                                route(
                                    'tasktrail.actionlog.destroy',
                                    cellContext.row.original.id,
                                ),
                                {
                                    async: true,
                                    preserveScroll: true,
                                },
                            );
                        },
                    })
                }
                title="Delete"
                aria-label="delete task"
                disabled={stageIsLocked}
            >
                <Trash strokeWidth={2.3} />
            </Button>
        </TableCell>
    );
};

export default React.memo(ActionsTableRowActions);
