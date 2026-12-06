import { Button } from '@/Components/ui/button';
import {
    initialiseTaskLevelData,
    TrackerPage,
    TrackerProps,
} from '../../Pages/Tracker';
import { DraftableTaskLevel } from '@/types/projects';
import { router, usePage } from '@inertiajs/react';
import { Plus, X } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { NodeApi, SimpleTree, Tree, TreeApi } from 'react-arborist';
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogHeader,
    AlertDialogTitle,
} from '@/Components/ui/alert-dialog';
import Node from './Node';
import TaskLevelTreeHelp from './TaskLevelTreeHelp';
import TreeControls from './TreeControls';

const createDraftNode = (
    parentNode: NodeApi<DraftableTaskLevel> | null,
    order: number,
) => ({
    id: self.crypto.randomUUID(),
    name: '',
    path: parentNode?.data.path ?? '',
    order,
    actionlogs: [],
    children: [],
    isDraft: true,
});

const generatePath = (
    parentId: string | null,
    id: string,
    tree: SimpleTree<DraftableTaskLevel>,
) => {
    const parent = parentId ? tree.find(parentId) : null;
    if (!parent) return id;
    return `${parent.data.path}.${id}`;
};

const TaskTree = ({ close }: { close: () => void }) => {
    const { projectCode, taskLevels } = usePage<TrackerProps>().props;
    const [draftableTaskLevels, setDraftableTaskLevels] = useState<
        DraftableTaskLevel[]
    >(initialiseTaskLevelData(taskLevels));
    const resetTaskLevelData = (page: TrackerPage) =>
        setDraftableTaskLevels(initialiseTaskLevelData(page.props.taskLevels));

    const tree = useMemo(
        () => new SimpleTree(draftableTaskLevels),
        [draftableTaskLevels],
    );
    const treeRef = React.useRef<TreeApi<DraftableTaskLevel>>();
    const createTopLevelNode = () => treeRef.current?.create();

    const [searchTerm, setSearchTerm] = useState('');

    return (
        <>
            <AlertDialog open={true}>
                <AlertDialogContent className="max-h-screen max-w-[900px] overflow-y-auto">
                    <AlertDialogHeader>
                        <div className="flex items-center">
                            <AlertDialogTitle className="flex items-center gap-4">
                                Task Levels <TaskLevelTreeHelp />
                            </AlertDialogTitle>
                            <Button
                                className="ml-auto"
                                variant="ghost"
                                size="icon"
                                onClick={() => close()}
                                aria-label="close"
                            >
                                <X />
                            </Button>
                        </div>
                    </AlertDialogHeader>
                    <TreeControls
                        createTopLevelNode={createTopLevelNode}
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                    />

                    <div className="w-full items-center rounded-lg bg-slate-50 p-2">
                        <Tree
                            ref={treeRef}
                            rowHeight={42}
                            height={(window.innerHeight / 5) * 3}
                            data={draftableTaskLevels}
                            searchTerm={searchTerm}
                            disableMultiSelection={true}
                            onCreate={({
                                parentId,
                                index,
                                parentNode,
                                ...rest
                            }) => {
                                const itemLength = tree.data.length;
                                const data = createDraftNode(
                                    parentNode,
                                    (parentNode?.children?.length ??
                                        itemLength) + 1,
                                );
                                tree.create({
                                    parentId,
                                    index:
                                        parentNode?.children?.length ??
                                        itemLength,
                                    data,
                                });
                                setDraftableTaskLevels(tree.data);
                                return data;
                            }}
                            onRename={({ name, id }) => {
                                tree.update({ id, changes: { name } });
                                setDraftableTaskLevels(tree.data);
                                const node = tree.find(id);
                                if (node) {
                                    const { id, isDraft, ...payload } =
                                        node.data;
                                    if (isDraft) {
                                        router.post(
                                            route('tasktrail.tasklevel.store'),
                                            {
                                                ...payload,
                                                project_code:
                                                    projectCode as string,
                                            },
                                            {
                                                async: true,
                                                onSuccess: (page) =>
                                                    resetTaskLevelData(
                                                        page as TrackerPage,
                                                    ),
                                            },
                                        );
                                    } else {
                                        router.patch(
                                            route(
                                                'tasktrail.tasklevel.update',
                                                id,
                                            ),
                                            {
                                                ...payload,
                                                project_code:
                                                    projectCode as string,
                                            },
                                            { async: true },
                                        );
                                    }
                                }
                            }}
                            onMove={({ dragIds, parentId, index }) => {
                                for (const id of dragIds) {
                                    tree.move({ id, parentId, index });
                                    const path = generatePath(
                                        parentId,
                                        id,
                                        tree,
                                    );
                                    const node = tree.find(id)!;
                                    const order = node.childIndex + 1;
                                    setDraftableTaskLevels(tree.data);
                                    router.patch(
                                        route(
                                            'tasktrail.tasklevel.update',
                                            node.data.id,
                                        ),
                                        {
                                            ...node.data,
                                            path,
                                            order,
                                            project_code: projectCode as string,
                                        },
                                        {
                                            async: true,
                                            onSuccess: (page) =>
                                                resetTaskLevelData(
                                                    page as TrackerPage,
                                                ),
                                        },
                                    );
                                }
                            }}
                            onDelete={(props) => {
                                for (const id of props.ids) {
                                    const taskLevel = tree.find(id);
                                    tree.drop({ id });
                                    setDraftableTaskLevels(tree.data);
                                    if (taskLevel?.data.isDraft) {
                                        return;
                                    }
                                    router.delete(
                                        route('tasktrail.tasklevel.destroy', id),
                                        {
                                            async: true,
                                            onSuccess: (page) =>
                                                resetTaskLevelData(
                                                    page as TrackerPage,
                                                ),
                                            onError: () => {
                                                if (taskLevel) {
                                                    tree.create({
                                                        parentId:
                                                            taskLevel.parent
                                                                ?.id ?? null,
                                                        index:
                                                            taskLevel.childIndex ??
                                                            0,
                                                        data: taskLevel.data,
                                                    });
                                                    setDraftableTaskLevels(
                                                        tree.data,
                                                    );
                                                }
                                            },
                                        },
                                    );
                                }
                            }}
                            openByDefault={false}
                            width="100%"
                        >
                            {Node}
                        </Tree>
                        <div className="mt-4 flex w-full items-center justify-center">
                            <Button
                                className="flex items-center justify-center gap-2 pl-14 pr-16"
                                onClick={createTopLevelNode}
                            >
                                <Plus className="h-6 w-6" /> Add New Item
                            </Button>
                        </div>
                    </div>
                </AlertDialogContent>
            </AlertDialog>
        </>
    );
};

export default TaskTree;
