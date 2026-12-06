import { Button } from '@/Components/ui/button';
import { Cog } from 'lucide-react';
import { useState } from 'react';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/Components/ui/alert-dialog';
import ProjectCategoryManager from './ProjectCategoryManager';
import SettingsModalOption from './SettingsModalOption';

const SettingsModal = () => {
    const [show, setShow] = useState(false);

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    const handleRowClick = () => {
        console.log('clicked');
    };

    return (
        <>
            <Button
                variant="outline"
                size="icon"
                className="shrink-0"
                onClick={handleShow}
            >
                <Cog />
            </Button>

            <AlertDialog
                open={show}
                onOpenChange={(open) => !open && handleClose}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Settings</AlertDialogTitle>
                    </AlertDialogHeader>
                    <AlertDialogDescription>
                        <div className="flex flex-col">
                            <Button onClick={handleRowClick}>
                                <SettingsModalOption
                                    title="Create/Manage Custom Categories"
                                    ModalComponent={ProjectCategoryManager}
                                />
                            </Button>
                        </div>
                    </AlertDialogDescription>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={handleClose}>
                            Close
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
};

export default SettingsModal;
