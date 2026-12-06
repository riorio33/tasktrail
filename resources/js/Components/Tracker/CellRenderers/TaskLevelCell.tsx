import { Button } from '@/Components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/Components/ui/command';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/Components/ui/popover';
import { TableCell } from '@/Components/ui/table';
import { Check, ChevronsUpDown } from 'lucide-react';
import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { TaskLevel } from '@/types/projects';
import { mutate } from '@/utils/mutateTable';

type TaskLevelCellProps = {
    actionLogId: number;
    taskLevels: TaskLevel[];
    defaultTaskLevel?: TaskLevel;
    stageIsLocked: boolean;
    taskLevelIndexes: { [key: number]: string };
};
const TaskLevelCell = ({
    actionLogId,
    taskLevels,
    defaultTaskLevel,
    stageIsLocked,
    taskLevelIndexes,
}: TaskLevelCellProps) => {
    const [show, setShow] = useState(false);

    if (!show || stageIsLocked)
        return (
            <TableCell onClick={() => setShow(true)}>
                {defaultTaskLevel
                    ? taskLevelIndexes[
                          defaultTaskLevel.id as unknown as number
                      ] +
                      ' ' +
                      defaultTaskLevel.name
                    : ''}
            </TableCell>
        );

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
                            mutate({
                                id: actionLogId,
                                tasklevel_id: parseInt(currentValue),
                            });
                            setShow(false);
                        }}
                        keywords={[levelData.name]}
                    >
                        <Check
                            className={cn(
                                'mr-2 h-4 w-4',
                                defaultTaskLevel?.id == levelData.id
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
    return (
        <TableCell>
            <Popover defaultOpen={true} onOpenChange={setShow}>
                <PopoverTrigger asChild>
                    <Button
                        variant="outline"
                        role="combobox"
                        aria-expanded={!!show}
                        className="max-w-[180px] justify-between"
                    >
                        <span className="overflow-hidden text-ellipsis">
                            {defaultTaskLevel?.name ?? 'Select task level...*'}
                        </span>
                        <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className="w-[300px] p-0">
                    <Command>
                        <CommandInput placeholder="Search Level...*" />
                        <CommandList>
                            <CommandEmpty>No level found.</CommandEmpty>
                            <CommandGroup>
                                {renderLevels(taskLevels)}
                            </CommandGroup>
                        </CommandList>
                    </Command>
                </PopoverContent>
            </Popover>
        </TableCell>
    );
};

export default TaskLevelCell;
