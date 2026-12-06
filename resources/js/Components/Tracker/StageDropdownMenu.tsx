import { Button } from '@/Components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/Components/ui/dropdown-menu';
import { Stage } from '@/types/projects';
import { router } from '@inertiajs/react';
import { Edit, EllipsisVertical, Lock, LockOpen, Trash } from 'lucide-react';
import { useContext, useState } from 'react';
import { ModalContext } from '../../contexts/modalContext';
import ActionsReassign from './ActionsReassign';

type StageDropdownMenuProps = {
    stage: Stage;
    stages: Stage[];
    setEditMode: (value: boolean) => void;
    editMode: boolean;
    canDelete: boolean;
};

const StageDropdownMenu = ({
    stage,
    stages,
    setEditMode,
    editMode,
    canDelete,
}: StageDropdownMenuProps) => {
    const modalContext = useContext(ModalContext);
    const setModal = modalContext.setModal;
    const [isOpen, setIsOpen] = useState(false);

    const processLockClick = () => {
        setIsOpen(false); // Ensure dropdown closes
        const selectedLockstage = document.getElementById(
            'stagesSelector',
        ) as HTMLInputElement;
        router.patch(
            route('tasktrail.stage.lock', stage.id),
            {
                lockStage: selectedLockstage?.value || 0,
            },
            {
                except: ['statuses'],
            },
        );
    };

    const handleDelete = () => {
        setIsOpen(false); // Ensure dropdown closes
        router.delete(route('tasktrail.stage.destroy', stage.id), {
            preserveScroll: true,
            except: ['statuses', 'projectCategories'],
        });
    };

    const handleEditClick = () => {
        setIsOpen(false); // Close dropdown when clicking edit
        setEditMode(!editMode);
    };

    const handleLockClick = () => {
        setIsOpen(false); // Close dropdown before opening modal
        setModal({
            open: true,
            title: stage.locked ? 'Unlock Stage' : 'Lock Stage',
            text: stage.locked
                ? `You are about to unlock the stage "${stage.title}". The actions will become editable again.`
                : `You are about to lock the stage "${stage.title}". The actions for this stage will no longer be editable. Would you like to reassign any uncompleted actions to a different stage?`,
            action: !stage.locked && (
                <ActionsReassign stages={stages} stage={stage} />
            ),
            onSuccess: () => processLockClick(),
        });
    };

    const handleDeleteClick = () => {
        setIsOpen(false); // Close dropdown before opening modal
        setModal({
            open: true,
            title: 'Delete Stage',
            text: 'Are you sure you want to permanently delete this stage?',
            onSuccess: () => handleDelete(),
        });
    };

    return (
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 rounded-full"
                >
                    <EllipsisVertical className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" sideOffset={5}>
                <DropdownMenuItem
                    aria-label="Edit Title"
                    onClick={handleEditClick}
                >
                    <Edit className="mr-2 h-4 w-4" />
                    Edit Title
                </DropdownMenuItem>

                <DropdownMenuItem
                    aria-label={`Toggle ${stage.locked ? 'Unlock' : 'Lock'} Stage`}
                    onClick={handleLockClick}
                >
                    {stage.locked ? (
                        <>
                            <LockOpen className="mr-2 h-4 w-4" />
                            Unlock Stage
                        </>
                    ) : (
                        <>
                            <Lock className="mr-2 h-4 w-4" />
                            Lock Stage
                        </>
                    )}
                </DropdownMenuItem>

                {canDelete && (
                    <DropdownMenuItem
                        onClick={handleDeleteClick}
                        className="text-red-500 focus:text-red-500"
                        aria-label="Delete Stage"
                    >
                        <Trash className="mr-2 h-4 w-4" />
                        Delete Stage
                    </DropdownMenuItem>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default StageDropdownMenu;
