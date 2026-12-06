import { ActionLog, ProjectDiscipline } from '@/types/projects';
import { mutate } from '@/utils/mutateTable';
import { FrequentStaffMember } from '@/utils/useAssigneeFrequencyByDiscipline';
import { ChevronsUp, ChevronUp, Minus } from 'lucide-react';
import React from 'react';
import ActionsTableDate from './ActionsTableDate';
import ActionsTableStaff from './ActionsTableStaff';
import Category from './CellRenderers/Category';
import { DisciplineCell } from './CellRenderers/Discipline';
import Priority from './CellRenderers/Priority';
import MarkdownEditor from './MarkdownEditor';
const SideBarItem = ({
    title,
    children,
}: {
    title: string;
    children?: React.ReactNode;
}) => {
    return (
        <>
            <h2 className="scroll-m-20 font-semibold tracking-tight">
                {title}
            </h2>
            <div>{children}</div>
        </>
    );
};

type ActionCardSidebarProps = {
    actionLog: ActionLog;
    project_disciplines: ProjectDiscipline[];
    assigneeFrequencyByDiscipline: Record<string, FrequentStaffMember[]>;
};
const ActionCardSidebar = ({
    actionLog,
    project_disciplines,
    assigneeFrequencyByDiscipline,
}: ActionCardSidebarProps) => {
    return (
        <div className="flex flex-col gap-2">
            <h1 className="scroll-m-20 text-xl font-semibold tracking-tight">
                Details
            </h1>
            <div className="my-8 grid auto-rows-max grid-cols-[min-content_1fr] items-center gap-3">
                <SideBarItem title="Assignee">
                    <ActionsTableStaff
                        fieldName="assignee"
                        id={actionLog.id}
                        stageIsLocked={false}
                        directoryId={actionLog.assignee?.directory_id}
                        onMutate={(data) =>
                            mutate({ id: actionLog.id, ...data })
                        }
                        disciplineId={
                            actionLog.discipline_id
                                ? actionLog.discipline_id
                                : ''
                        }
                        assigneeFrequencyByDiscipline={
                            assigneeFrequencyByDiscipline
                        }
                        isInDetails={true}
                    />
                </SideBarItem>
                <SideBarItem title="Reviewer">
                    <ActionsTableStaff
                        fieldName="checker"
                        id={actionLog.id}
                        stageIsLocked={false}
                        directoryId={actionLog.checker?.directory_id}
                        onMutate={(data) =>
                            mutate({ id: actionLog.id, ...data })
                        }
                        disciplineId={
                            actionLog.discipline_id
                                ? actionLog.discipline_id
                                : ''
                        }
                        assigneeFrequencyByDiscipline={
                            assigneeFrequencyByDiscipline
                        }
                        isInDetails={true}
                    />
                </SideBarItem>

                <SideBarItem title="Discipline">
                    <DisciplineCell
                        key={actionLog.discipline_id}
                        stageIsLocked={false}
                        onMutate={(data) =>
                            mutate({ id: actionLog.id, ...data })
                        }
                        projectDisciplines={project_disciplines}
                        discipline={actionLog.discipline}
                        id={actionLog.id}
                        isInDetails={true}
                    />
                </SideBarItem>

                <SideBarItem title="Category">
                    <Category
                        category={actionLog.category}
                        id={actionLog.id}
                        stageIsLocked={false}
                        onMutate={(data, id) =>
                            mutate({ id, category: data.category })
                        }
                        isInDetails={true}
                    />
                </SideBarItem>

                <SideBarItem title="Priority">
                    <div className="flex items-center gap-2">
                        {actionLog.priority === 'Low' ? (
                            <Minus />
                        ) : actionLog.priority === 'Medium' ? (
                            <ChevronUp className="inline text-yellow-500" />
                        ) : (
                            <ChevronsUp />
                        )}
                        <Priority
                            priority={actionLog.priority}
                            stageIsLocked={false}
                            id={actionLog.id}
                            onMutate={(data, id) =>
                                mutate({ id, priority: data.priority })
                            }
                            isInDetails={true}
                        />
                    </div>
                </SideBarItem>

                <SideBarItem title="Raised">
                    <ActionsTableDate
                        id={actionLog.id}
                        fieldName={'raised_date'}
                        stageIsLocked={false}
                        initialValue={
                            actionLog.raised_date ? actionLog.raised_date : ''
                        }
                        onMutate={(raised_date, id) =>
                            mutate({
                                id,
                                raised_date: raised_date.raised_date,
                            })
                        }
                        isInDetails={true}
                    />
                </SideBarItem>

                <SideBarItem title="Due">
                    <ActionsTableDate
                        id={actionLog.id}
                        fieldName={'actionby_date'}
                        stageIsLocked={false}
                        initialValue={
                            actionLog.actionby_date
                                ? actionLog.actionby_date
                                : ''
                        }
                        onMutate={(actionby_date, id) =>
                            mutate({
                                id,
                                actionby_date: actionby_date.actionby_date,
                            })
                        }
                        isInDetails={true}
                    />
                </SideBarItem>

                <SideBarItem title="Reviewed">
                    <ActionsTableDate
                        id={actionLog.id}
                        fieldName={'checked_date'}
                        stageIsLocked={false}
                        initialValue={
                            actionLog.checked_date ? actionLog.checked_date : ''
                        }
                        onMutate={(checked_date, id) =>
                            mutate({
                                id,
                                checked_date: checked_date.checked_date,
                            })
                        }
                        isInDetails={true}
                    />
                </SideBarItem>

                <SideBarItem title="Completed">
                    <ActionsTableDate
                        id={actionLog.id}
                        fieldName={'completed_date'}
                        stageIsLocked={false}
                        initialValue={
                            actionLog.completed_date
                                ? actionLog.completed_date
                                : ''
                        }
                        onMutate={(completed_date, id) =>
                            mutate({
                                id,
                                completed_date: completed_date.completed_date,
                            })
                        }
                        isInDetails={true}
                    />
                </SideBarItem>

                <SideBarItem title="Filepath & Comments">
                    <MarkdownEditor
                        isInDetails={true}
                        minWidth={150}
                        text={actionLog.filepath ?? ''}
                        saveText={(md) => {
                            mutate({
                                id: actionLog.id,
                                filepath: md,
                            });
                        }}
                    />
                </SideBarItem>
            </div>
        </div>
    );
};

export default ActionCardSidebar;
