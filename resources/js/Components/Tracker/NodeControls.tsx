import { Button } from '@/Components/ui/button';
import { DraftableTaskLevel } from '@/types/projects';
import { Edit, Plus, Trash } from 'lucide-react';
import { useState } from 'react';
import { NodeApi } from 'react-arborist';
import NodeDeleteWarning from './NodeDeleteWarning';

const NodeControls = ({ node }: { node: NodeApi<DraftableTaskLevel> }) => {
    const [confirm, setConfirm] = useState(false);
    const deleteNode = () => node.tree.delete(node.id);
    if (confirm) {
        return (
            <NodeDeleteWarning
                node={node}
                cancel={() => setConfirm(false)}
                deleteNode={() => {
                    deleteNode();
                    setConfirm(false);
                }}
            />
        );
    }
    return (
        <div className="my-2 flex gap-2">
            <Button
                variant="secondary"
                onClick={() =>
                    node.tree.create({ parentId: node.id, index: 0 })
                }
                size="icon"
                aria-label="Add Child"
            >
                <Plus />
            </Button>
            <Button
                variant="outline"
                onClick={() => {
                    node.edit();
                }}
                size="icon"
                aria-label="Edit"
            >
                <Edit />
            </Button>
            <Button
                variant="destructive"
                onClick={() => {
                    if (node.data.actionlogs?.length > 0) {
                        setConfirm(true);
                    } else {
                        deleteNode();
                    }
                }}
                size={'icon'}
                aria-label="Delete"
            >
                <Trash />
            </Button>
        </div>
    );
};
export default NodeControls;
