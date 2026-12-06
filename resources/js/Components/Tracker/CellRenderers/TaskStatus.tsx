import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { ActionLog, Status } from '@/types/projects';
import React, { useEffect, useMemo, useState } from 'react';
import BulkEditableTableCell from './Base/BulkEditableTableCell';

type TaskStatusProps = {
    amIPm: boolean;
    statusData: Status[];
    status_id: ActionLog['status_id'];
    completed_date: ActionLog['completed_date'];
    hasAssignee: boolean;
    checked_date: ActionLog['checked_date'];
    hasChecker: boolean;
    stageIsLocked: boolean;
    id: ActionLog['id'];
    onMutate: (data: Partial<ActionLog>, id: number) => void;
};

const TaskStatus = ({
    id,
    stageIsLocked,
    amIPm,
    statusData,
    status_id,
    completed_date,
    hasAssignee,
    hasChecker,
    checked_date,
    onMutate,
}: TaskStatusProps) => {
    const [show, setShow] = useState(false);
    const [statusId, setStatusId] = useState(() => status_id);

    const isMyReviewStatusDisabled = (status: Status) => {
        if (status.pmOnly && !amIPm) return true;

        if (
            status.mustBeChecked &&
            (!completed_date || !hasAssignee || !checked_date || !hasChecker)
        )
            return true;

        return false;
    };

    const statusName = statusData.find((status) => status.id === statusId)?.name ?? ''

    return statusData
        .filter((status) => status.pmOnly)
        .map((status) => status.id)
        .includes(statusId) && !amIPm ? (
        <BulkEditableTableCell>
            <input
                style={{ width: '100%' }}
                className={`form-control form-control-sm transparentInput`}
                type="text"
                readOnly
                defaultValue={statusData.find((status) => status.pmOnly)?.name}
            />
        </BulkEditableTableCell>
    ) : (
        <>
            {!show || stageIsLocked ? (
                <BulkEditableTableCell
                    onClick={() => setShow(true)}
                    ariaLabel='Alter status'
                >
                    {statusName}
                </BulkEditableTableCell>
            ) : (
                <BulkEditableTableCell >
                    <Select
                        value={statusId.toString() || undefined}
                        disabled={stageIsLocked}
                        onValueChange={(value) => {
                            // Use the onMutate callback for bulk mutations
                            setStatusId(parseInt(value));
                            onMutate(
                                { status_id: parseInt(value) },
                                id,
                            );

                            setShow(false);
                        }}
                        onOpenChange={(open) => setShow(open)}
                        defaultOpen={true}
                    >
                        <SelectTrigger>
                            <SelectValue placeholder="Select Status..." />
                        </SelectTrigger>
                        <SelectContent>
                            {statusData.map((status) => (
                                <SelectItem
                                    key={status.id}
                                    value={status.id.toString()}
                                    disabled={isMyReviewStatusDisabled(status)}
                                >
                                    {status.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                </BulkEditableTableCell>
            )}
        </>
    );
};

export default React.memo(TaskStatus);
