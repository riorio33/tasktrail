import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { ActionLog, ProjectCategory } from '@/types/projects';
import { usePage } from '@inertiajs/react';
import React, { useState } from 'react';
import BulkEditableTableCell from './Base/BulkEditableTableCell';

type CategoryProps = {
    category: ActionLog['category'];
    stageIsLocked: boolean;
    id: ActionLog['id'];
    onMutate?: (data: Partial<Pick<ActionLog, 'category'>>, id: number) => void;
    isInDetails?: boolean;
};

const Category = ({
    category,
    stageIsLocked,
    id,
    onMutate,
    isInDetails = false,
}: CategoryProps) => {
    const [show, setShow] = useState(false);
    const [value, setValue] = useState(category);

    const { projectCategories } = usePage().props as unknown as {
        projectCategories: ProjectCategory[];
    };

    if (!show || stageIsLocked)
        return (
            <BulkEditableTableCell
                onClick={() => setShow(true)}
                ariaLabel="Alter category"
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
                value={value ?? undefined}
                disabled={stageIsLocked}
                onValueChange={(newCategory) => {
                    setValue(newCategory as typeof category);
                    onMutate
                        ? onMutate(
                              { category: newCategory as typeof category },
                              id,
                          )
                        : null;
                    setShow(false);
                }}
                onOpenChange={(open) => setShow(open)}
                defaultOpen={true}
            >
                <SelectTrigger>
                    <SelectValue placeholder="Not set" />
                </SelectTrigger>

                <SelectContent aria-label="Category options">
                    <SelectItem value="Calculation">Calculation</SelectItem>
                    <SelectItem value="Coordination">Coordination</SelectItem>
                    <SelectItem value="RFI">RFI</SelectItem>
                    {projectCategories?.map((category: ProjectCategory) => (
                        <SelectItem key={category.name} value={category.name}>
                            {category.name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </BulkEditableTableCell>
    );
};

export default React.memo(Category);
