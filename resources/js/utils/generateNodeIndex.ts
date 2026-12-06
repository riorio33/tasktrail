import { DraftableTaskLevel } from '@/types/projects';
import { NodeApi, SimpleTree } from 'react-arborist';
import { TaskLevelStringId } from './createTaskLevelTree';

const isNodeApi = (node: any): node is NodeApi => {
    return node instanceof NodeApi;
};

export const generateNodeIndex = (
    node:
        | Exclude<
              ReturnType<
                  InstanceType<typeof SimpleTree<TaskLevelStringId>>['find']
              >,
              null
          >
        | NodeApi<DraftableTaskLevel>,
) => {
    const rowIndexes: (number | null)[] = [node.childIndex + 1];
    let currentNode = node;
    while (
        currentNode?.parent &&
        (isNodeApi(currentNode)
            ? !currentNode.parent.isRoot
            : currentNode.parent.id !== 'ROOT')
    ) {
        rowIndexes.unshift(currentNode.parent.childIndex + 1);
        currentNode = currentNode.parent;
    }
    return rowIndexes.join('.') + '.';
};
