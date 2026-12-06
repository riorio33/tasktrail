import { Input } from '@/Components/ui/input';
import { ActionLog } from '@/types/projects';
import React, { useState } from 'react';
import BulkEditableTableCell from './Base/BulkEditableTableCell';

const TextCell = ({
    fieldName,
    stageIsLocked,
    initialValue,
    onMutate,
    id,
}: {
    id: ActionLog['id'];
    fieldName: string;
    stageIsLocked: boolean;
    initialValue: string;
    onMutate: (
        data: Partial<Record<string, string>>,
        id: number
    ) => void;
}) => {
    const [value, setValue] = useState(initialValue);
    const [show, setShow] = useState(false);

    if (!show || stageIsLocked)
        return (
            <BulkEditableTableCell ariaLabel='Alter text content'>
                <span onClick={() => setShow(true)}>{value ?? ''}</span>
            </BulkEditableTableCell>
        );

    return (
        <BulkEditableTableCell ariaLabel='Alter text content'>
            <Input
                autoFocus
                className="w-[150px]"
                disabled={stageIsLocked}
                type="text"
                value={value}
                onChange={(e) => {
                    setValue(e.target.value);
                }}
                onBlur={() => {
                    onMutate({ [fieldName]: value }, id)
                    setShow(false);
                }}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                        e.currentTarget.blur();
                    }
                }}
            />
        </BulkEditableTableCell>
    );
};

export default React.memo(TextCell);
