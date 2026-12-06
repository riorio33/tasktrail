import { useState } from 'react';

// Components
import { Card, CardTitle } from '@/Components/ui/card';
import { Input } from '@/Components/ui/input';
import { ActionLog, Stage } from '@/types/projects';
import { router } from '@inertiajs/react';
import { SearchState } from '../../Pages/Tracker';
import StageDropdownMenu from './StageDropdownMenu';

import StageCardContent from './StageCardContent';

type StageBlockCardProps = {
    stage: Stage;
    searchState: SearchState;
    setSearchState: React.Dispatch<React.SetStateAction<SearchState>>;
    handleToggleStage: (stageId: number) => number;
    putInEditMode?: boolean;
    getActions: (stageId: number) => ActionLog[];
    stages: Stage[];
    disciplineFilter?: string[];
};

const StageBlockCard = ({
    stage,
    searchState,
    setSearchState,
    handleToggleStage,
    putInEditMode,
    getActions,
    disciplineFilter,
    stages,
}: StageBlockCardProps) => {
    const [editMode, setEditMode] = useState(putInEditMode || false);
    const [localStage, setLocalStage] = useState(stage);

    const handleTextEdit = (field: string, value: string) => {
        setLocalStage({ ...stage, [field]: value });
        router.patch(
            route('tasktrail.stage.update', stage.id),
            { [field]: value },
            { async: true, except: ['statuses', 'projectCategories'] },
        );
        setEditMode(false);
    };

    const actions = getActions(stage.id);
    const { totalTasks, completedTasks, completionPercentage } =
        calculateActionStats(actions);

    const canDelete = checkStageDeletable(actions);

    return (
        <Card
            aria-label={`${localStage.title} Stage Card`}
            className={`min-w-[250px] ${searchState?.stage_id === stage.id ? 'border border-black' : ''}`}
        >
            <div className="grid grid-cols-[1fr,auto] gap-x-2 p-3 py-2">
                {/* Left column: Title */}
                <div className="flex flex-col gap-2">
                    <div className="w-fit">
                        {editMode ? (
                            <Input
                                value={localStage.title}
                                onChange={(e) =>
                                    setLocalStage({
                                        ...localStage,
                                        title: e.target.value,
                                    })
                                }
                                onBlur={() =>
                                    handleTextEdit('title', localStage.title)
                                }
                                className="text-base font-bold"
                            />
                        ) : (
                            <CardTitle
                                className="cursor-pointer text-lg font-bold"
                                onClick={() =>
                                    setSearchState({
                                        ...searchState,
                                        stage_id: handleToggleStage(stage.id),
                                    })
                                }
                                role="button"
                            >
                                {localStage.title}
                            </CardTitle>
                        )}
                    </div>
                </div>

                {/* Right column: Dropdown menu */}
                <div>
                    <StageDropdownMenu
                        stage={stage}
                        stages={stages}
                        setEditMode={setEditMode}
                        editMode={editMode}
                        canDelete={canDelete}
                    />
                </div>
                <StageCardContent
                    totalTasks={totalTasks}
                    completedTasks={completedTasks}
                    completionPercentage={completionPercentage}
                    isFiltered={!!disciplineFilter}
                />
            </div>
        </Card>
    );
};

export default StageBlockCard;

const calculateActionStats = (actions: ActionLog[]) => {
    const totalTasks = actions.length;
    const completedTasks = actions.filter((log) => log.status_id === 7).length;
    const completionPercentage =
        totalTasks > 0 ? ((completedTasks / totalTasks) * 100).toFixed(0) : '0';

    return { totalTasks, completedTasks, completionPercentage };
};

const checkStageDeletable = (actions: ActionLog[]) => {
    return actions.length === 0;
};
