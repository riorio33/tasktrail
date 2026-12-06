import { Check, ChevronsUpDown } from 'lucide-react';
import * as React from 'react';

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
import { cn } from '@/lib/utils';
import { Discipline, ProjectDiscipline } from '@/types/projects';
import { projectDisciplineActions } from './ProjectDisciplineState';

type Props = {
    disciplines: Discipline[];
    draftProjectDisciplines: {
        discipline: ProjectDiscipline['discipline'];
        lead?: Partial<ProjectDiscipline['lead']>;
    }[];
    dispatch: React.Dispatch<projectDisciplineActions>;
};

export function DisciplineCombobox({
    disciplines,
    draftProjectDisciplines,
    dispatch,
}: Props) {
    const [open, setOpen] = React.useState(false);
    const [value, setValue] = React.useState('');
    const [inputValue, setInputValue] = React.useState('');

    const unselectedDisciplines = disciplines.filter(
        (d) => !draftProjectDisciplines.some((ud) => ud.discipline.id === d.id),
    );

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className="w-full justify-between"
                >
                    Select discipline...
                    <ChevronsUpDown className="opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="max-w-full justify-between p-0">
                <Command>
                    <CommandInput
                        value={inputValue}
                        onValueChange={setInputValue}
                        placeholder="Search discipline..."
                        className="h-9"
                    />
                    <CommandList
                        // Fixes issue that stopped scroll wheel scrolling due to conflict with dialog
                        onWheel={(e) => {
                            e.stopPropagation();
                        }}
                    >
                        <CommandEmpty>
                            <p>No discipline found.</p>
                        </CommandEmpty>
                        <CommandGroup>
                            {unselectedDisciplines.map((discipline) => (
                                <CommandItem
                                    key={discipline.stub}
                                    value={discipline.stub}
                                    onSelect={(currentValue) => {
                                        dispatch({
                                            type: 'add_discipline',
                                            discipline,
                                        });
                                        setValue(
                                            currentValue === value
                                                ? ''
                                                : currentValue,
                                        );
                                        setOpen(false);
                                    }}
                                >
                                    {discipline.title}
                                    <Check
                                        className={cn(
                                            'ml-auto',
                                            value === discipline.title
                                                ? 'opacity-100'
                                                : 'opacity-0',
                                        )}
                                    />
                                </CommandItem>
                            ))}
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
}