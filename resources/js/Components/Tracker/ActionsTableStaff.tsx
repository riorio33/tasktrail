import { ActionLog } from '@/types/projects';
import { FrequentStaffMember } from '@/utils/useAssigneeFrequencyByDiscipline';
import PeoplePicker from '@/Components/People/PeoplePicker';
import React, { useState } from 'react';
import BulkEditableTableCell from './CellRenderers/Base/BulkEditableTableCell';
import Person from '@/Components/Person';

const autoFocus = (element: HTMLInputElement | null) => {
    setTimeout(() => {
        // Ensures people picker is only focused on when cell initially clicked
        // to avoid unwanted behavior
        if (element && document.activeElement !== element) {
            element.focus();
        }
    }, 0);
};

const ActionsTableStaff = ({
    fieldName,
    directoryId,
    stageIsLocked,
    id,
    disciplineId,
    assigneeFrequencyByDiscipline,
    onMutate,
    isInDetails = false,
}: {
    id: ActionLog['id'];
    stageIsLocked: boolean;
    fieldName: string;
    directoryId?: string;
    disciplineId: number | string;
    assigneeFrequencyByDiscipline: {
        [disciplineId: string]: FrequentStaffMember[];
    };
    onMutate: (data: Partial<ActionLog>, id: number) => void;
    isInDetails?: boolean;
}) => {
    const [isEditing, setIsEditing] = useState(false);

    return isEditing ? (
        <BulkEditableTableCell isInDetails={isInDetails}>
            <PeoplePicker
                ref={autoFocus}
                people={
                    assigneeFrequencyByDiscipline[disciplineId] ??
                    assigneeFrequencyByDiscipline['__general__']
                }
                placeholder="Assign a person..."
                disabled={stageIsLocked}
                selectionChanged={(event) => {
                    const personDetails = event.detail[0];

                    if (!personDetails) return;

                    const personData = {
                        directory_id: personDetails.id,
                        display_name: personDetails.displayName,
                        email: personDetails.mail,
                    };

                    // Use the onMutate callback
                    onMutate({ [fieldName]: personData }, id);

                    setIsEditing(false);
                }}
                onBlur={() => setIsEditing(false)}
            />
        </BulkEditableTableCell>
    ) : directoryId ? (
        <BulkEditableTableCell
            isInDetails={isInDetails}
            onClick={() => {
                if (!stageIsLocked) setIsEditing(true);
            }}
            ariaLabel="Alter assignee"
        >
            <Person
                disabled={stageIsLocked}
                directoryId={directoryId}
                onRemove={() => {
                    // Use the onMutate callback for removal
                    onMutate({ [fieldName]: null }, id);
                }}
            />
        </BulkEditableTableCell>
    ) : (
        <BulkEditableTableCell
            isInDetails={isInDetails}
            onClick={() => {
                if (!stageIsLocked) setIsEditing(true);
            }}
            ariaLabel={`Alter ${fieldName}`}
        >
            <p className="cursor-pointer text-muted-foreground">
                Not allocated
            </p>
        </BulkEditableTableCell>
    );
};

export default React.memo(ActionsTableStaff);
