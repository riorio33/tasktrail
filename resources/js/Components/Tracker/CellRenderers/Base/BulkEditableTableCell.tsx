import { TableCell } from '@/Components/ui/table';
import React from 'react';

interface BulkEditableTableCellProps {
    onClick?: () => void;
    ariaLabel?: string;
    children: React.ReactNode;
    isInDetails?: boolean;
}

const BulkEditableTableCell: React.FC<BulkEditableTableCellProps> = ({
    onClick,
    ariaLabel,
    children,
    isInDetails = false,
}) => {
    return (
        <TableCell
            className={`bulk-editable-cell ${isInDetails && 'border-b-0'}`}
            onClick={onClick}
            aria-label={ariaLabel ?? 'Edit cell'}
        >
            <div className={`bulk-editable-content flex items-center px-1`}>
                {children}
            </div>
        </TableCell>
    );
};

export default BulkEditableTableCell;
