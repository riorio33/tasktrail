import { Discipline, ProjectDiscipline } from '@/types/projects';
import { router, usePage } from '@inertiajs/react';
import { useReducer } from 'react';
import { Alert } from '@/Components/ui/alert';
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
import { DisciplineCombobox } from './DisciplineCombobox';
import ProjectDisciplineField from './ProjectDisciplineField';
import { projectDisciplinesReducer } from './ProjectDisciplineState';

type ProjectSettingsProps = {
    open: boolean;
    onClose(): void;
};

const ProjectSettings = ({ open, onClose }: ProjectSettingsProps) => {
    const {
        errors,
        projectCode,
        disciplines,
        project: { project_disciplines },
    } = usePage().props as unknown as ReturnType<typeof usePage>['props'] & {
        projectCode: string;
        project: { project_disciplines: ProjectDiscipline[] };
        disciplines: Discipline[];
    };
    const [draftProjectDisciplines, dispatch] = useReducer(
        projectDisciplinesReducer,
        project_disciplines.map(({ discipline, lead }) => ({
            discipline,
            lead,
        })),
    );

    return (
        <AlertDialog open={open}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Project Discipline Settings
                    </AlertDialogTitle>
                    <AlertDialogDescription className="-pb-4">
                        Select or update discipline on this project.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        router.put(
                            route(
                                'tasktrail.projectDisciplines.updateBulk',
                                projectCode,
                            ),
                            {
                                projectDisciplines: draftProjectDisciplines.map(
                                    (projectDiscipline) => ({
                                        discipline_id:
                                            projectDiscipline.discipline.id,
                                        lead: projectDiscipline.lead,
                                    }),
                                ),
                            },

                            {
                                except: ['statuses', 'projectCategories'],
                                onSuccess: onClose,
                            },
                        );
                    }}
                >
                    <AlertDialogDescription>
                        <div className="mb-4 flex flex-col gap-2">
                            <div className="mb-2">
                                <DisciplineCombobox
                                    disciplines={disciplines}
                                    draftProjectDisciplines={
                                        draftProjectDisciplines
                                    }
                                    dispatch={dispatch}
                                ></DisciplineCombobox>
                            </div>
                            <div className="max-h-96 overflow-auto">
                                {draftProjectDisciplines.map((discipline) => (
                                    <ProjectDisciplineField
                                        draftProjectDisciplines={
                                            draftProjectDisciplines
                                        }
                                        dispatch={dispatch}
                                        discipline={discipline}
                                    />
                                ))}
                                {/* TODO: Investigate `projectDisciplines` below should be snake case as per the type def */}
                            </div>
                            {errors?.projectDisciplines && (
                                <Alert className="mt-2" variant="destructive">
                                    {errors.projectDisciplines}
                                </Alert>
                            )}
                        </div>
                    </AlertDialogDescription>
                    <AlertDialogFooter>
                        <AlertDialogCancel
                            onClick={() => {
                                dispatch({
                                    type: 'reset',
                                    initialState: project_disciplines,
                                });
                                router.reload({ only: ['project'] });
                                onClose();
                            }}
                        >
                            Close
                        </AlertDialogCancel>
                        <AlertDialogAction type="submit">
                            Save Changes
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </form>
            </AlertDialogContent>
        </AlertDialog>
    );
};

export default ProjectSettings;
