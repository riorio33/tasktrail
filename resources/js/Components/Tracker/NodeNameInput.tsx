import { DraftableTaskLevel } from '@/types/projects';
import { NodeApi } from 'react-arborist';

const NodeNameInput = ({ node }: { node: NodeApi<DraftableTaskLevel> }) => {
    return (
        <input
            type="text"
            defaultValue={node.data.name}
            onFocus={(e) => e.currentTarget.select()}
            onBlur={(e) => {
                if (e.currentTarget.value === '') {
                    node.tree.delete(node.id);
                } else {
                    node.submit(e.currentTarget.value);
                }
            }}
            onKeyDown={(e) => {
                if (e.key === 'Escape') node.reset();
                if (e.key === 'Enter') node.submit(e.currentTarget.value);
            }}
            autoFocus
        />
    );
};

export default NodeNameInput;
