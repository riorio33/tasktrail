import { DraftableTaskLevel } from '@/types/projects';
import { generateNodeIndex } from '@/utils/generateNodeIndex';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { NodeRendererProps } from 'react-arborist';
import NodeControls from './NodeControls';
import NodeNameInput from './NodeNameInput';

const Node = ({
    node,
    dragHandle,
    style,
}: NodeRendererProps<DraftableTaskLevel>) => {
    return (
        <div
            style={style}
            ref={dragHandle}
            className={`node ${node.isSelected ? 'selected' : null}`}
        >
            <span style={{ display: 'flex', alignItems: 'center' }}>
                {node.children && node.children.length > 0 ? (
                    <span
                        onClick={() => node.toggle()}
                        style={{ fontSize: '1.3rem', width: '1.5rem' }}
                    >
                        {node.isOpen ? <ChevronDown /> : <ChevronRight />}
                    </span>
                ) : (
                    <span style={{ width: '1.5rem' }}></span>
                )}
                {
                    <span style={{ marginRight: '0.5rem' }}>
                        {generateNodeIndex(node)}
                    </span>
                }
                {node.isEditing ? (
                    <NodeNameInput node={node} />
                ) : (
                    <div onDoubleClick={() => node.edit()}>
                        {node.data.name}
                    </div>
                )}
            </span>
            <NodeControls node={node} />
        </div>
    );
};

export default Node;
