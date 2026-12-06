import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { ActionLog } from '@/types/projects';
import React, { useState } from 'react';
import BulkEditableTableCell from './Base/BulkEditableTableCell';

type TaskPlanStatusProps = {
    taskPlan: ActionLog['task_plan'];
    stageIsLocked: boolean;
    id: ActionLog['id'];
    onMutate: (data: Partial<ActionLog>, id: number,) => void;
};

const TaskPlanStatus = ({
    id,
    taskPlan,
    stageIsLocked,
    onMutate,
}: TaskPlanStatusProps) => {
    const [value, setValue] = useState(() => taskPlan);
    const [show, setShow] = useState(false);

    if (!show || stageIsLocked)
        return (
            <BulkEditableTableCell
                onClick={() => setShow(true)}
                ariaLabel='Alter task plan'
            >
                {value ?? ''}
            </BulkEditableTableCell>
        );

    return (
        <BulkEditableTableCell>
            <Select
                value={(value as string) || undefined}
                disabled={stageIsLocked}
                onValueChange={(value) => {
                    setValue(value as typeof taskPlan);

                    // Use the onMutate callback for mutations
                    onMutate(
                        { task_plan: value as typeof taskPlan },
                        id
                    );

                    setShow(false);
                }}
                onOpenChange={(open) => setShow(open)}
                defaultOpen={true}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Not set" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="Not required (see Description)">
                        Not required (see Description)
                    </SelectItem>
                    <SelectItem value="Not started">Not started</SelectItem>
                    <SelectItem value="In progress">In progress</SelectItem>
                    <SelectItem value="Ready for review">
                        Ready for review
                    </SelectItem>
                    <SelectItem value="Reviewed">Reviewed</SelectItem>
                </SelectContent>
            </Select>
        </BulkEditableTableCell>
    );
};

export default React.memo(TaskPlanStatus);