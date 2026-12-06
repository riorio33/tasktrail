import { ProjectCategory } from '@/types/projects';
import { router, usePage } from '@inertiajs/react';
import React, { useEffect, useState } from 'react';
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
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';

type CategoryModalFormProps = {
    category?: ProjectCategory;
    showModal: boolean;
    setShowModal: (show: boolean) => void;
};

const ProjectCategoryForm: React.FC<CategoryModalFormProps> = ({
    category,
    showModal,
    setShowModal,
}) => {
    const [isLoading, setIsLoading] = useState(false);
    const { projectCode } = usePage().props;

    const [categoryName, setCategoryName] = useState<string>(
        category?.name || '',
    );

    useEffect(() => {
        setCategoryName(category?.name || '');
    }, [category]);

    const handleCloseModal = () => {
        setShowModal(false);
    };

    const handleSaveCategory = () => {
        const categoryData = {
            name: categoryName,
            projectId: projectCode as string,
        };

        const onSuccess = () => {
            handleCloseModal();
        };

        if (category) {
            router.put(
                route('tasktrail.projectCategory.update', category.id),
                categoryData,
                {
                    async: true,
                    onSuccess,
                    onStart: () => setIsLoading(true),
                    onFinish: () => setIsLoading(false),
                },
            );
        } else {
            router.post(route(`tasktrail.projectCategory.store`), categoryData, {
                async: true,
                onSuccess,
                onStart: () => setIsLoading(true),
                onFinish: () => setIsLoading(false),
            });
        }
        setCategoryName('');
    };

    return (
        <AlertDialog
            open={showModal}
            onOpenChange={(open) => !open && handleCloseModal}
        >
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        {category ? 'Edit' : 'Create'} Category
                    </AlertDialogTitle>
                </AlertDialogHeader>
                <AlertDialogDescription>
                    <Label htmlFor="categoryName">Category Name:</Label>
                    <Input
                        type="text"
                        id="categoryName"
                        value={categoryName}
                        onChange={(e) => setCategoryName(e.target.value)}
                        aria-label="Category Name"
                        aria-describedby="categoryNameLabel"
                    />
                </AlertDialogDescription>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={handleCloseModal}>
                        Close
                    </AlertDialogCancel>
                    <AlertDialogAction
                        onClick={handleSaveCategory}
                        disabled={isLoading}
                    >
                        {isLoading ? 'Saving...' : 'Save Category'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
};

export default ProjectCategoryForm;
