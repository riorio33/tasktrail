import { Filter } from 'lucide-react';
import { Progress } from '@/Components/ui/progress';
import CompletionPercentage from './CompletionPercentage';
import TaskStats from './TaskStats';

const DisciplineFilteredContent = ({
    disciplineFilter,
    disciplineActions,
    completionPercentage,
}: {
    disciplineFilter: string[];
    disciplineActions:
        | {
              name: string;
              actions: number;
              completed: number;
          }[]
        | undefined;
    completionPercentage: string;
}) => {
    return (
        <>
            {disciplineFilter.map((disciplineName) => {
                const disciplineActionStats = disciplineActions?.find(
                    (d) => d.name === disciplineName,
                );
                return (
                    <TaskStats
                        key={disciplineName}
                        tasks={disciplineActionStats?.actions ?? 0}
                        completedTasks={disciplineActionStats?.completed ?? 0}
                        label={disciplineName}
                    />
                );
            })}
            <div className="mt-2">
                <CompletionPercentage percentage={completionPercentage}>
                    <Filter
                        className="h-3.5 w-3.5 text-purple-600"
                        data-testid="filter-icon"
                    />
                </CompletionPercentage>
            </div>
            <Progress
                value={parseInt(completionPercentage)}
                style={{
                    marginBottom: '0.5rem',
                }}
                className="col-span-full mt-2 [&>div]:bg-purple-600"
            />
        </>
    );
};

export default DisciplineFilteredContent;
