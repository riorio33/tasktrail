import { Button } from '@/Components/ui/button';
import { TrackerProps } from '../../Pages/Tracker';
import { useForm, usePage } from '@inertiajs/react';
import { Import, Loader2Icon } from 'lucide-react';
import { useState } from 'react';
import ProjectPicker from '../Tracker/ProjectPicker';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/Components/ui/alert-dialog';

const ImportModal = () => {
    const { data, setData, post, processing, errors } = useForm({
        source: '',
    });
    const [show, setShow] = useState(false);

    const { project } = usePage<TrackerProps>().props;

    const handleClose = () => setShow(false);
    const handleShow = () => setShow(true);

    return (
        <>
            <Button variant="outline" className="shrink-0" onClick={handleShow}>
                <Import /> Import
            </Button>

            <AlertDialog
                open={show}
                onOpenChange={(open) => !open && handleClose}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Data Import</AlertDialogTitle>
                    </AlertDialogHeader>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            post(
                                route(
                                    'tasktrail.projects.import',
                                    project.project_code,
                                ),
                                {
                                    onSuccess: handleClose,
                                    async: true,
                                },
                            );
                        }}
                    >
                        <AlertDialogDescription className="mb-4">
                            Select a project and click "Import" to copy all task
                            levels and tasks into this project.
                        </AlertDialogDescription>
                        <ProjectPicker
                            value={data.source}
                            onChange={(source) => setData({ source })}
                        />
                        {errors.source ? (
                            <p className="mt-2 text-destructive">
                                {errors.source}
                            </p>
                        ) : null}
                        <AlertDialogFooter className="mt-4">
                            <AlertDialogCancel onClick={handleClose}>
                                Close
                            </AlertDialogCancel>
                            <Button
                                disabled={!data.source || processing}
                                type="submit"
                                className="relative"
                            >
                                {processing ? (
                                    <Loader2Icon className="absolute inset-0 m-auto animate-spin" />
                                ) : null}
                                Import
                            </Button>
                        </AlertDialogFooter>
                    </form>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
};

export default ImportModal;
