// React
import { useContext } from 'react';

//Contexts
import { ModalContext } from '../../contexts/modalContext';
import { Alert, AlertTitle } from '@/Components/ui/alert';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/Components/ui/alert-dialog';

function MainModal() {
    const modalContext = useContext(ModalContext);
    const modal = modalContext.modal;
    const setModal = modalContext.setModal;

    const handleClose = () => setModal({ ...modal, open: false });

    return (
        <>
            {modal.open && (
                <AlertDialog
                    open={modal.open}
                    onOpenChange={(open) => !open && handleClose}
                >
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>{modal.title}</AlertDialogTitle>
                        </AlertDialogHeader>
                        <Alert>
                            <AlertDialogDescription className='font-medium text-black'>{modal.text}</AlertDialogDescription>
                        </Alert>
                        {modal.action}

                        <AlertDialogFooter>
                            <AlertDialogCancel onClick={handleClose}>
                                Cancel
                            </AlertDialogCancel>
                            <AlertDialogAction
                                variant="destructive"
                                onClick={() => {
                                    modal.onSuccess();
                                    handleClose();
                                }}
                            >
                                OK, go ahead!
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}
        </>
    );
}

export default MainModal;
