import { ProjectDiscipline } from '@/types/projects';
import PeoplePicker from '@/Components/People/PeoplePicker';
import { Trash2 } from 'lucide-react';
import { Dispatch } from 'react';
import { Button } from '@/Components/ui/button';
import { projectDisciplineActions } from './ProjectDisciplineState';

type ProjectDisciplineFieldProps = {
    discipline: {
        discipline: ProjectDiscipline['discipline'];
        lead?: Partial<ProjectDiscipline['lead']>;
    };
    draftProjectDisciplines: {
        discipline: ProjectDiscipline['discipline'];
        lead?: Partial<ProjectDiscipline['lead']>;
    }[];
    dispatch: Dispatch<projectDisciplineActions>;
};
const ProjectDisciplineField = ({
    discipline,
    draftProjectDisciplines,
    dispatch,
}: ProjectDisciplineFieldProps) => {
    const draft = draftProjectDisciplines.find(
        (projectDiscipline) =>
            projectDiscipline.discipline.id === discipline.discipline.id,
    );
    return (
        <div
            key={discipline.discipline.id}
            className="mr-2 flex h-[90px] items-center justify-between pl-1"
        >
            <div className="flex items-center space-x-2">
                <label
                    htmlFor={discipline.discipline.id.toString()}
                    className="font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                    {discipline.discipline.title}
                </label>
            </div>
            <div className="flex items-end justify-items-end">
                <div className="min-w-[230px] flex-col">
                    <label className="" htmlFor="peoplePickerInput">
                        Discipline Lead:
                    </label>
                    <PeoplePicker
                        defaultSelectedUserIds={
                            draft?.lead?.directory_id ? [draft.lead.directory_id] : []
                        }
                        selectionChanged={(event) => {
                            const personDetails = event.detail[0];
                            if (personDetails) {
                                dispatch({
                                    type: 'add_discipline_lead',
                                    disciplineId: discipline.discipline.id,
                                    lead: {
                                        directory_id: personDetails.id,
                                        display_name: personDetails.displayName,
                                        email: personDetails.mail,
                                    },
                                });
                            } else {
                                dispatch({
                                    type: 'remove_discipline_lead',
                                    disciplineId: discipline.discipline.id,
                                });
                            }
                        }}
                        onBlur={() => null}
                        placeholder="Search"
                    />
                </div>
                <div className="mb-1 ml-2">
                    <Button
                        type="button"
                        size="icon"
                        onClick={() => {
                            dispatch({
                                type: 'remove_discipline',
                                id: discipline.discipline.id,
                            });
                            dispatch({
                                type: 'remove_discipline_lead',
                                disciplineId: discipline.discipline.id,
                            });
                        }}
                    >
                        <Trash2 />
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default ProjectDisciplineField;
