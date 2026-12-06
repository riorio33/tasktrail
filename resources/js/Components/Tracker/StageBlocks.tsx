import { SearchState } from '../../Pages/Tracker';
import StageBlockCard from './StageBlockCard';
import { ActionLog, Stage, Status } from '@/types/projects';
import { ColumnFilter } from '@tanstack/react-table';
import AddAStage from './AddAStage';

type StageBlocksProps = {
    statuses: Status[];
    stages: Stage[];
    actionLogs: ActionLog[];
    searchState: SearchState;
    setSearchState: React.Dispatch<React.SetStateAction<SearchState>>;
    disciplineFilter?: ColumnFilter;
};

const StageBlocks = ({
    statuses,
    stages,
    actionLogs,
    searchState,
    setSearchState,
    disciplineFilter,
}: StageBlocksProps) => {
    const handleToggleStage = (stage_id: number) => {
        if (searchState?.stage_id === stage_id) return 0;
        return stage_id;
    };

    const completedStatus = statuses.find(({ name }) => name === 'Completed');

    const getActions = (stage_id: number) =>
        actionLogs.filter((log) => log.stage_id === stage_id);

    // Gets actions by stage and applies discipline filter if set
    const getFilteredActions = (stage_id: number) => {
        const stageLogs = actionLogs.filter((log) => log.stage_id === stage_id);

        if (disciplineFilter) {
            return stageLogs.filter((log) => (disciplineFilter.value as string[]).includes(log.discipline ? log.discipline.title : ''));
        } else {
            return stageLogs
        }
    }

    return (
        <div className="container m-0 mb-2 mt-2 p-0">
            <div className="flex gap-3">
                {stages.map((stage, index) => (
                    <div
                        key={stage.id}
                        className="relative"
                    >
                        <StageBlockCard
                            stage={stage}
                            searchState={searchState}
                            setSearchState={setSearchState}
                            handleToggleStage={handleToggleStage}
                            getActions={getFilteredActions}
                            disciplineFilter={
                                disciplineFilter?.value as string[]
                            }
                            stages={stages}
                        />

                        {/* Add stage button after last card */}
                        {index === stages.length - 1 && (
                            <div className="hidden sm:block absolute -right-20 top-1/2 -translate-y-1/2">
                                <AddAStage stageCount={stages?.length} />
                            </div>
                        )}
                    </div>
                ))}
            </div>
            <div className="flex justify-center mt-4 sm:hidden">
                <AddAStage stageCount={stages?.length} />
            </div>
        </div>
    );
};

export default StageBlocks;
