import { Table } from '@tanstack/react-table';
import { ChevronsDown, ChevronsUp } from 'lucide-react';

type ExpandCollapseAllProps<TData> = {
    table: Table<TData>;
};

const ExpandCollapseAllButton = <TData,>({
    table,
}: ExpandCollapseAllProps<TData>) => {
    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
            }}
            onClick={() => table.toggleAllRowsExpanded()}
        >
            {table.getIsAllRowsExpanded() ? (
                <ChevronsUp className="cursor-pointer self-center" />
            ) : (
                <ChevronsDown className="cursor-pointer self-center" />
            )}
        </div>
    );
};

export default ExpandCollapseAllButton;
