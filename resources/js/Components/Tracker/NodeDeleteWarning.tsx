import { Button } from '@/Components/ui/button';
import { DraftableTaskLevel } from '@/types/projects';
import { NodeApi } from 'react-arborist';

const NodeDeleteWarning = ({
    node,
    cancel,
    deleteNode,
}: {
    node: NodeApi<DraftableTaskLevel>;
    cancel: () => void;
    deleteNode: () => void;
}) => {
    return (
        <div className="flex items-center gap-2">
            <span className="mr-4 text-sm">
                Delete {node.data.actionlogs?.length} tasks?
            </span>
            <Button variant="outline" size="sm" onClick={cancel}>
                Cancel
            </Button>
            <Button variant="destructive" size="sm" onClick={deleteNode}>
                Delete
            </Button>
        </div>
    );
};

export default NodeDeleteWarning;
