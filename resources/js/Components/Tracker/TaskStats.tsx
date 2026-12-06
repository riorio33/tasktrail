import { Separator } from '@/Components/ui/separator';

const TaskStats = ({
    tasks,
    completedTasks,
    label,
}: {
    tasks: number;
    completedTasks: number;
    label: string;
}) => {
    return (
        <div className="col-span-2 mt-1 flex flex-col space-y-1 text-sm">
            <div className="flex items-center gap-1">
                <span className="font-bold">{tasks}</span> {label} task
                {tasks !== 1 ? 's' : ''}
                <Separator
                    className="h-[80%] bg-gray-400"
                    orientation="vertical"
                />
                <span className="font-bold">{completedTasks}</span> completed
            </div>
        </div>
    );
};

export default TaskStats;
