import { Filter } from 'lucide-react';
import { Progress } from '@/Components/ui/progress';
import CompletionPercentage from './CompletionPercentage';
import TaskStats from './TaskStats';

const StageCardContent = ({
    totalTasks,
    completedTasks,
    completionPercentage,
    isFiltered = false,
}: {
    totalTasks: number;
    completedTasks: number;
    completionPercentage: string;
    isFiltered: boolean;
}) => {
    return (
        <>
            <TaskStats
                tasks={totalTasks}
                completedTasks={completedTasks}
                label=""
            />
            <div className="mt-2">
                <CompletionPercentage percentage={completionPercentage} >
                    {isFiltered && <Filter
                        className="h-3.5 w-3.5 text-purple-600"
                        data-testid="filter-icon"
                    />}
                </CompletionPercentage>
            </div>
            <Progress
                value={parseInt(completionPercentage)}
                style={{
                    marginBottom: '0.5rem',
                }}
                data-testid="stage-progress"
                className={`col-span-full mt-2 ${isFiltered ? '[&>div]:bg-purple-600' : ''}`}
            />
        </>
    );
};

export default StageCardContent;
