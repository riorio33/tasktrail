import { TaskLevel } from '@/types/projects';
import { SimpleTree } from 'react-arborist';

export type TaskLevelStringId = Omit<TaskLevel, 'id' | 'children'> & {
    id: string;
    children: TaskLevelStringId[];
};

const createTaskLevelTree = (
    tasks: TaskLevel[],
): SimpleTree<TaskLevelStringId> => {
    const taskLevelStringIds = tasks.map(
        function convertTaskLevelToTaskLevelStringId(task): TaskLevelStringId {
            const taskLevelStringId: TaskLevelStringId = {
                ...task,
                id: task.id.toString(),
                children: task.children.map(
                    convertTaskLevelToTaskLevelStringId,
                ),
            };
            return taskLevelStringId;
        },
    );
    const tree = new SimpleTree<TaskLevelStringId>(taskLevelStringIds);
    return tree;
};

export default createTaskLevelTree;
