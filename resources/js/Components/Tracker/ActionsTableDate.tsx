import { ActionLog } from '@/types/projects';
import formatDate from '@/utils/formatDate';
import { format } from 'date-fns';
import React, { useState } from 'react';
import { DatePicker } from '@/Components/ui/datepicker';
import BulkEditableTableCell from './CellRenderers/Base/BulkEditableTableCell';

const ActionsTableDate = ({
    id,
    fieldName,
    stageIsLocked,
    initialValue,
    onMutate,
    isInDetails = false,
}: {
    id: ActionLog['id'];
    fieldName: string;
    stageIsLocked: boolean;
    initialValue: string;
    onMutate?: (data: Partial<ActionLog>, id: number) => void;
    isInDetails?: boolean;
}) => {
    const [value, setValue] = useState(initialValue);
    const [show, setShow] = useState(false);

    if (!show || stageIsLocked)
        return (
            <BulkEditableTableCell
                isInDetails={isInDetails}
                onClick={() => setShow(true)}
                ariaLabel="Alter date"
            >
                {!value && isInDetails ? (
                    <p className="cursor-pointer text-muted-foreground">
                        not set
                    </p>
                ) : value ? (
                    <p className={`${isInDetails && 'cursor-pointer'}`}>
                        {format(new Date(value), 'dd/MM/yyyy')}
                    </p>
                ) : (
                    ''
                )}
            </BulkEditableTableCell>
        );

    return (
        <BulkEditableTableCell isInDetails={isInDetails}>
            <DatePicker
                className="flex w-full max-w-[150px] justify-center"
                disabled={stageIsLocked}
                selectedDate={value ? new Date(value) : undefined}
                onDateChange={(date) => {
                    const formattedDate = (date && formatDate(date)) ?? '';
                    setValue(formattedDate);
                    onMutate
                        ? onMutate({ [fieldName]: formattedDate }, id)
                        : null;

                    setShow(false);
                }}
                defaultOpen={true}
                onFocusOutside={() => setShow(false)}
            />
        </BulkEditableTableCell>
    );
};

export default React.memo(ActionsTableDate);
