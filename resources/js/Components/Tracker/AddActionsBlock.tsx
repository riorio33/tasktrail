import { Button } from '@/Components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/Components/ui/select';
import { cn } from '@/lib/utils';
import { SearchState } from '../../Pages/Tracker';
import {
    ActionLog,
    ProjectDiscipline,
    Stage,
    TaskLevel,
} from '@/types/projects';
import { router, usePage } from '@inertiajs/react';
import { Check, ChevronsUpDown, Plus } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/Components/ui/command';
import { Input } from '@/Components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/Components/ui/popover';

type AddActionsBlockProps = {
    stages: Stage[];
    searchState: SearchState;
    taskLevelData: TaskLevel[];
    taskLevelIndexes: { [key: number]: string };
};

const AddActionsBlock = ({
    stages,
    searchState,
    taskLevelData,
    taskLevelIndexes,
}: AddActionsBlockProps) => {
    const [open, setOpen] = useState(false);
    const {
        projectCode,
        project: { project_disciplines },
    } = usePage().props as unknown as {
        projectCode: string;
        project: { project_disciplines: ProjectDiscipline[] };
    };
    const blankState: Partial<ActionLog> = {
        action: '',
        stage_id: searchState.stage_id || 0,
        project_code: projectCode as string,
        status_id: 1,
        tasklevel_id: 0,
        completed: 0,
    };

    const [localLog, setLocalLog] = useState<Partial<ActionLog>>(blankState);

    useEffect(() => {
        setLocalLog((localLog) => ({
            ...localLog,
            stage_id: localLog.stage_id,
        }));
    }, [searchState.stage_id]);

    const handleClick = () => {
        router.post(route('tasktrail.actionlog.store'), localLog, { async: true });
        setLocalLog((localLog) => ({
            ...localLog,
            action: '',
        }));
        if (taskNameInputRef.current) {
            taskNameInputRef.current.focus();
        }
    };

    const renderLevels = (data: TaskLevel[], level = 0) => {
        return data?.map((levelData) => {
            const taskLevelIndex =
                taskLevelIndexes[levelData.id as unknown as number];
            return (
                <React.Fragment key={levelData.id}>
                    <CommandItem
                        key={levelData.id}
                        value={levelData.id.toString()}
                        onSelect={(currentValue) => {
                            setLocalLog({
                                ...localLog,
                                tasklevel_id: parseInt(currentValue),
                            });
                            setOpen(false);
                        }}
                        keywords={[levelData.name]}
                    >
                        <Check
                            className={cn(
                                'mr-2 h-4 w-4',
                                localLog.tasklevel_id === levelData.id
                                    ? 'opacity-100'
                                    : 'opacity-0',
                            )}
                        />
                        {`${'\u00A0'.repeat(level * 4)}${taskLevelIndex ?? ''} ${levelData.name}`}
                    </CommandItem>
                    {Array.isArray(levelData.children) &&
                        renderLevels(levelData.children, level + 1)}
                </React.Fragment>
            );
        });
    };
    const getSelectedLogName = (data: TaskLevel[], id: number): string => {
        for (const level of data) {
            const taskLevelIndex = taskLevelIndexes[level.id];
            if (level.id === id) {
                return `${taskLevelIndex ?? ''} ${level.name}`;
            }
            if (Array.isArray(level.children)) {
                const name = getSelectedLogName(level.children, id);
                if (name) return name;
            }
        }
        return '';
    };
    const taskNameInputRef = React.useRef<HTMLInputElement>(null);

    const addTaskDisabled =
        (localLog.action?.length ?? 0) < 3 ||
        localLog.stage_id === 0 ||
        localLog.tasklevel_id === 0;
    return (
        <div>
            <div className="flex max-w-[1000px] items-center gap-4 px-4 py-4">
                <Input
                    ref={taskNameInputRef}
                    type="text"
                    className="w-[300px]"
                    placeholder="Enter task name... *"
                    value={localLog.action}
                    onChange={(e) =>
                        setLocalLog({ ...localLog, action: e.target.value })
                    }
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !addTaskDisabled) {
                            e.preventDefault();
                            handleClick();
                        }
                    }}
                />

                <Popover open={open} onOpenChange={setOpen}>
                    <PopoverTrigger asChild>
                        <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={!!open}
                            className="w-[300px] justify-between font-normal"
                        >
                            {localLog.tasklevel_id
                                ? getSelectedLogName(
                                      taskLevelData,
                                      localLog.tasklevel_id,
                                  )
                                : 'Select task level...*'}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-[300px] p-0">
                        <Command>
                            <CommandInput placeholder="Search Level...*" />
                            <CommandList>
                                <CommandEmpty>No level found.</CommandEmpty>
                                <CommandGroup>
                                    {renderLevels(taskLevelData)}
                                </CommandGroup>
                            </CommandList>
                        </Command>
                    </PopoverContent>
                </Popover>

                <Select
                    value={
                        localLog.stage_id
                            ? localLog.stage_id?.toString()
                            : undefined
                    }
                    onValueChange={(value) =>
                        setLocalLog({
                            ...localLog,
                            stage_id: parseInt(value),
                        })
                    }
                >
                    <SelectTrigger className="w-[280px]">
                        <SelectValue placeholder="Select Stage...*" />
                    </SelectTrigger>
                    <SelectContent>
                        {stages?.map((stage: Stage) => {
                            return (
                                <SelectItem
                                    key={stage.id}
                                    value={stage.id.toString()}
                                >
                                    {stage.title}
                                </SelectItem>
                            );
                        })}
                    </SelectContent>
                </Select>

                <Select
                    value={localLog.discipline_id?.toString() ?? ''}
                    onValueChange={(value) => {
                        if (value === 'unset') {
                            setLocalLog({
                                ...localLog,
                                discipline_id: null,
                            });
                            return;
                        }
                        setLocalLog({
                            ...localLog,
                            discipline_id: parseInt(value),
                        });
                    }}
                >
                    <SelectTrigger className="w-[280px]">
                        <SelectValue placeholder="Select Discipline..." />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="unset">Not set</SelectItem>
                        {project_disciplines.map(({ discipline }) => {
                            return (
                                <SelectItem
                                    key={discipline.id}
                                    value={discipline.id.toString()}
                                >
                                    {discipline.title}
                                </SelectItem>
                            );
                        })}
                    </SelectContent>
                </Select>

                <div className="form-group col-md-1">
                    <Button
                        onClick={() => handleClick()}
                        type="submit"
                        disabled={addTaskDisabled}
                    >
                        <Plus />
                        Add task
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default AddActionsBlock;
