import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { ActionLog, Stage } from '@/types/projects';
import { CellContext } from '@tanstack/react-table';
import { useState } from 'react';
import BulkEditableTableCell from './Base/BulkEditableTableCell';

type StageProps = {
    cellContext: CellContext<ActionLog, string>;
    onMutate: (data: Partial<ActionLog>, id: number) => void;
};

const StageCell = ({ cellContext, onMutate }: StageProps) => {
    const [value, setValue] = useState(() => cellContext.row.original.stage_id);
    const [show, setShow] = useState(false);

    const { stages } = cellContext.table.getState();
    const stageIsLocked: boolean =
        stages?.find(
            (stage: Stage) => stage.id === cellContext.row.original.stage_id,
        )?.locked === 1;

    if (!show || stageIsLocked)
        return (
            <BulkEditableTableCell
                onClick={() => !stageIsLocked && setShow(true)}
                ariaLabel="Alter stage"
            >
                {cellContext.cell.getValue() ?? ''}
            </BulkEditableTableCell>
        );

    return (
        <BulkEditableTableCell>
            <Select
                value={value.toString()}
                disabled={stageIsLocked}
                onValueChange={(value) => {
                    setValue(parseInt(value));

                    // Use the onMutate callback for mutations
                    onMutate(
                        { stage_id: parseInt(value) },
                        cellContext.row.original.id,
                    );

                    setShow(false);
                }}
                onOpenChange={(open) => setShow(open)}
                defaultOpen={true}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Select Stage...*">
                        {
                            stages.find((stage: Stage) => stage.id === value)
                                ?.title
                        }
                    </SelectValue>
                </SelectTrigger>
                <SelectContent>
                    {stages.map((stage: Stage) => (
                        <SelectItem key={stage.id} value={stage.id.toString()}>
                            {stage.title}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </BulkEditableTableCell>
    );
};

export default StageCell;
