import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { Discipline, ProjectDiscipline } from '@/types/projects';
import React, { useState } from 'react';
import BulkEditableTableCell from './Base/BulkEditableTableCell';

type DisciplineProps = {
    stageIsLocked: boolean;
    projectDisciplines: ProjectDiscipline[];
    discipline: Discipline | null;
    id: number;
    onMutate?: (
        data: Partial<{ discipline_id: number | null }>,
        id: number,
    ) => void;
    isInDetails?: boolean;
};

export const DisciplineCell = ({
    stageIsLocked,
    projectDisciplines,
    discipline,
    id,
    onMutate,
    isInDetails = false,
}: DisciplineProps) => {
    const [value, setValue] = useState(discipline);
    const [show, setShow] = useState(false);

    if (!show || stageIsLocked)
        return (
            <BulkEditableTableCell
                onClick={() => setShow(true)}
                ariaLabel="Alter discipline"
                isInDetails={isInDetails}
            >
                {!value?.title && isInDetails ? (
                    <p className="cursor-pointer text-muted-foreground">
                        not set
                    </p>
                ) : (
                    <p className={`${isInDetails && 'cursor-pointer'}`}>
                        {value?.title}
                    </p>
                )}
            </BulkEditableTableCell>
        );

    return (
        <BulkEditableTableCell isInDetails={isInDetails}>
            <Select
                value={
                    value?.id !== undefined ? value.id.toString() : undefined
                }
                disabled={stageIsLocked}
                onValueChange={(value) => {
                    if (value === 'unset') {
                        setValue(null);

                        const updateDetails = { discipline_id: null };

                        if (onMutate) {
                            onMutate(updateDetails, id);
                        }
                    } else {
                        const parsedValue = parseInt(value);
                        const selectedDiscipline = projectDisciplines.find(
                            (d) => d.discipline.id === parsedValue,
                        );

                        if (!selectedDiscipline) return;

                        setValue(selectedDiscipline.discipline);

                        const update = { discipline_id: parsedValue };

                        if (onMutate) {
                            onMutate(update, id);
                        }
                    }

                    setShow(false);
                }}
                onOpenChange={(open) => setShow(open)}
                defaultOpen={true}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Not set" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="unset">Not set</SelectItem>
                    {projectDisciplines.map(({ discipline }) => (
                        <SelectItem
                            key={discipline.id}
                            value={discipline.id.toString()}
                        >
                            {discipline.title}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </BulkEditableTableCell>
    );
};

export default React.memo(DisciplineCell);
