import { TrackerProps } from '../../Pages/Tracker';
import { Project } from '@/types/projects';
import { Deferred, usePage } from '@inertiajs/react';
import { ChevronsUpDown } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button } from '@/Components/ui/button';
import {
    Command,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
} from '@/Components/ui/command';
import { Popover, PopoverContent, PopoverTrigger } from '@/Components/ui/popover';
import { Spinner } from '@/Components/ui/spinner';

type ProjectPickerProps = {
    value: string;
    onChange: (project_code: string) => void;
};

const ProjectPicker = ({ value, onChange }: ProjectPickerProps) => {
    const [open, setOpen] = useState(false);
    const [inputValue, setInputValue] = useState('');

    // poor man's cache since inertia deferred props get wiped
    // temporarily when laravel redirects to the same route
    // e.g. if form validation fails
    const projects = useRef<Pick<Project, 'project_code' | 'project_name'>[]>();
    const props = usePage<TrackerProps>().props;
    if (props.projects) projects.current = props.projects;

    const selectedProject = projects.current?.find(
        ({ project_code }) => project_code === value,
    );
    return (
        <Popover
            open={open}
            onOpenChange={(open) => {
                setInputValue('');
                setOpen(open);
            }}
        >
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={!!open}
                    className="w-full justify-between"
                    aria-label="Select project"
                >
                    {selectedProject
                        ? `${selectedProject.project_code} - ${selectedProject.project_name}`
                        : 'Select project'}
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0">
                <Command shouldFilter={false}>
                    <CommandInput
                        onValueChange={(value) => setInputValue(value)}
                        placeholder="Search project..."
                    />
                    <CommandList>
                        <CommandGroup>
                            <Deferred data="projects" fallback={<Spinner />}>
                                <>
                                    {projects.current
                                        ?.filter(
                                            (project) =>
                                                project.project_name.toLowerCase().includes(
                                                    inputValue.toLowerCase(),
                                                ) ||
                                                project.project_code.includes(
                                                    inputValue,
                                                ),
                                        )
                                        .slice(0, 50)
                                        .map((project) => (
                                            <CommandItem
                                                key={project.project_code}
                                                value={project.project_code}
                                                onSelect={(currentValue) => {
                                                    onChange(
                                                        currentValue === value
                                                            ? ''
                                                            : currentValue,
                                                    );
                                                    setInputValue('');
                                                    setOpen(false);
                                                }}
                                            >
                                                {`${project.project_code} - ${project.project_name}`}
                                            </CommandItem>
                                        ))}
                                </>
                            </Deferred>
                        </CommandGroup>
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
};

export default ProjectPicker;
