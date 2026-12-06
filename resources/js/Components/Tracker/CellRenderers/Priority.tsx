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

type PriorityProps = {
    priority: ActionLog['priority'];
    stageIsLocked: boolean;
    id: ActionLog['id'];
    onMutate?: (data: Partial<ActionLog>, id: number) => void;
    isInDetails?: boolean;
};

const Priority = ({
    priority,
    stageIsLocked,
    id,
    onMutate,
    isInDetails = false,
}: PriorityProps) => {
    const [value, setValue] = useState(() => priority);
    const [show, setShow] = useState(false);

    if (!show || stageIsLocked)
        return (
            <BulkEditableTableCell
                onClick={() => setShow(true)}
                ariaLabel="Alter priority"
                isInDetails={isInDetails}
            >
                {!value && isInDetails ? (
                    <p className="cursor-pointer text-muted-foreground">
                        not set
                    </p>
                ) : (
                    <p className={`${isInDetails && 'cursor-pointer'}`}>
                        {value}
                    </p>
                )}
            </BulkEditableTableCell>
        );

    return (
        <BulkEditableTableCell isInDetails={isInDetails}>
            <Select
                value={value ? (value as string) : undefined}
                disabled={stageIsLocked}
                onValueChange={(value) => {
                    setValue(value as typeof priority);
                    onMutate
                        ? onMutate({ priority: value as typeof priority }, id)
                        : null;
                    setShow(false);
                }}
                onOpenChange={(open) => setShow(open)}
                defaultOpen={true}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Not set" />
                </SelectTrigger>
                <SelectContent>
                    <SelectItem value="Low">Low</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="High">High</SelectItem>
                </SelectContent>
            </Select>
        </BulkEditableTableCell>
    );
};

export default React.memo(Priority);
