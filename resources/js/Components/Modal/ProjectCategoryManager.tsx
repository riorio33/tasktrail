import { Button } from '@/Components/ui/button';
import { ProjectCategory } from '@/types/projects';
import { router, usePage } from '@inertiajs/react';
import { Edit, Plus, Trash } from 'lucide-react';
import React, { useState } from 'react';
import {
    AlertDialog,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/Components/ui/alert-dialog';
import ProjectCategoryForm from './ProjectCategoryForm';

type ProjectCategoryManagerProps = {
    show: boolean;
    handleClose: () => void;
};

const ProjectCategoryManager: React.FC<ProjectCategoryManagerProps> = ({
    show,
    handleClose,
}) => {
    const { projectCategories } = usePage().props as unknown as {
        projectCategories: ProjectCategory[];
    };

    const [showCreator, setShowCreator] = useState(false);
    const [showEditor, setShowEditor] = useState(false);
    const [editingCategoryId, setEditingCategoryId] = useState<null | string>(
        null,
    );

    const handleDeleteCategory = (id: string) => {
        router.delete(route('tasktrail.projectCategory.update', id), {
            async: true,
        });
    };

    const CategoryListGroup = ({
        categories,
    }: {
        categories: ProjectCategory[];
    }) => (
        <div className="flex flex-col">
            {categories?.length > 0 ? (
                categories.map((category) => (
                    <div
                        key={category.id}
                        style={{
                            padding: '0.25rem',
                            paddingLeft: '1rem',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '1rem',
                        }}
                    >
                        {category.name}
                        <div className="flex items-center gap-4">
                            <Button
                                variant={'outline'}
                                onClick={() => {
                                    setEditingCategoryId(category.id);
                                    setShowEditor(true);
                                }}
                                aria-label="Edit"
                                size="icon"
                            >
                                <Edit />
                            </Button>
                            <Button
                                onClick={() =>
                                    handleDeleteCategory(category.id)
                                }
                                variant="destructive"
                                aria-label="Delete"
                                size="icon"
                            >
                                <Trash />
                            </Button>
                        </div>
                    </div>
                ))
            ) : (
                <span>There are no categories to display.</span>
            )}
        </div>
    );

    return (
        <>
            <AlertDialog
                open={show}
                onOpenChange={(open) => !open && handleClose}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>
                            Manage Project Categories
                        </AlertDialogTitle>
                        <Button
                            onClick={() => setShowCreator(true)}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '0.5rem',
                                paddingRight: '0.8rem',
                                marginLeft: 'auto',
                                float: 'right',
                            }}
                            size="sm"
                        >
                            <Plus className="h-6 w-6" />
                            Create New Category
                        </Button>
                    </AlertDialogHeader>
                    <AlertDialogDescription>
                        {projectCategories && (
                            <CategoryListGroup categories={projectCategories} />
                        )}
                    </AlertDialogDescription>
                    <AlertDialogFooter>
                        <AlertDialogCancel onClick={handleClose}>
                            Close
                        </AlertDialogCancel>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            {editingCategoryId && projectCategories && (
                <ProjectCategoryForm
                    showModal={showEditor}
                    setShowModal={setShowEditor}
                    category={projectCategories.find(
                        (category) => category.id === editingCategoryId,
                    )}
                />
            )}

            <ProjectCategoryForm
                showModal={showCreator}
                setShowModal={setShowCreator}
            />
        </>
    );
};

export default ProjectCategoryManager;
