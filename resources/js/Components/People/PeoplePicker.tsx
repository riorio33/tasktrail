import {
    Popover,
    PopoverAnchor,
    PopoverContent,
} from '@/Components/ui/popover';
import { cn } from '@/lib/utils';
import { User, X } from 'lucide-react';
import {
    forwardRef,
    KeyboardEvent,
    useEffect,
    useId,
    useRef,
    useState,
} from 'react';

export type DirectoryPerson = {
    id: string;
    displayName: string;
    mail?: string;
    jobTitle?: string;
    department?: string;
};

type PeoplePickerProps = {
    placeholder?: string;
    disabled?: boolean;
    /** People offered before anything has been typed, such as frequent assignees. */
    people?: DirectoryPerson[];
    /** Directory IDs of the people already chosen. */
    defaultSelectedUserIds?: string[];
    /** Called with the chosen person in `detail`, or an empty `detail` when the choice is cleared. */
    selectionChanged: (event: { detail: DirectoryPerson[] }) => void;
    onBlur?: () => void;
};

const MIN_SEARCH_LENGTH = 2;

/**
 * Picks one person from the staff directory. Search results come from the
 * `people.index` route; suggestions passed in are shown until the user types.
 */
const PeoplePicker = forwardRef<HTMLInputElement, PeoplePickerProps>(
    (
        {
            placeholder = 'Search',
            disabled = false,
            people,
            defaultSelectedUserIds,
            selectionChanged,
            onBlur,
        },
        ref,
    ) => {
        const listId = useId();
        const containerRef = useRef<HTMLDivElement>(null);
        const listRef = useRef<HTMLUListElement>(null);
        const [query, setQuery] = useState('');
        const [results, setResults] = useState<DirectoryPerson[]>([]);
        const [isOpen, setIsOpen] = useState(false);
        const [isSearching, setIsSearching] = useState(false);
        const [activeIndex, setActiveIndex] = useState(0);
        const [selected, setSelected] = useState<DirectoryPerson | null>(null);

        const defaultSelectedId = defaultSelectedUserIds?.[0];

        useEffect(() => {
            if (!defaultSelectedId) {
                setSelected(null);
                return;
            }

            let cancelled = false;

            fetch(route('people.show', defaultSelectedId))
                .then((response) => (response.ok ? response.json() : null))
                .then((person: DirectoryPerson | null) => {
                    if (!cancelled && person) setSelected(person);
                })
                .catch(() => {});

            return () => {
                cancelled = true;
            };
        }, [defaultSelectedId]);

        const trimmedQuery = query.trim();
        const isSearchable = trimmedQuery.length >= MIN_SEARCH_LENGTH;

        useEffect(() => {
            if (!isSearchable) {
                setResults([]);
                setIsSearching(false);
                return;
            }

            let cancelled = false;
            setIsSearching(true);

            const timer = setTimeout(() => {
                fetch(route('people.index', { search: trimmedQuery }))
                    .then((response) => (response.ok ? response.json() : []))
                    .then((found: DirectoryPerson[]) => {
                        if (!cancelled) setResults(found);
                    })
                    .catch(() => {
                        if (!cancelled) setResults([]);
                    })
                    .finally(() => {
                        if (!cancelled) setIsSearching(false);
                    });
            }, 250);

            return () => {
                cancelled = true;
                clearTimeout(timer);
            };
        }, [trimmedQuery, isSearchable]);

        const options = isSearchable ? results : (people ?? []);

        useEffect(() => {
            setActiveIndex(0);
        }, [options.length, isSearchable]);

        const choose = (person: DirectoryPerson) => {
            setSelected(person);
            setQuery('');
            setIsOpen(false);
            selectionChanged({ detail: [person] });
        };

        const clear = () => {
            setSelected(null);
            selectionChanged({ detail: [] });
        };

        const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                setIsOpen(true);
                setActiveIndex((index) =>
                    Math.min(index + 1, options.length - 1),
                );
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setActiveIndex((index) => Math.max(index - 1, 0));
            } else if (
                event.key === 'Enter' &&
                isOpen &&
                options[activeIndex]
            ) {
                event.preventDefault();
                choose(options[activeIndex]);
            } else if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        const emptyMessage = isSearching
            ? 'Searching...'
            : isSearchable
              ? 'No one found'
              : trimmedQuery.length > 0
                ? `Type at least ${MIN_SEARCH_LENGTH} characters`
                : null;

        const isListShown =
            isOpen &&
            !selected &&
            (options.length > 0 || emptyMessage !== null);

        // The list floats in its own layer so that it is never hidden behind the rows of a table.
        return (
            <Popover
                open={isListShown}
                onOpenChange={(open) => {
                    if (!open) setIsOpen(false);
                }}
            >
                <PopoverAnchor asChild>
                    <div
                        ref={containerRef}
                        data-people-picker
                        className="relative w-full"
                        onBlur={(event) => {
                            const next = event.relatedTarget;
                            const staysInPicker =
                                containerRef.current?.contains(next) ||
                                listRef.current?.contains(next);

                            if (!staysInPicker) {
                                setIsOpen(false);
                                onBlur?.();
                            }
                        }}
                    >
                        {selected ? (
                            <div className="flex h-9 items-center justify-between gap-2 rounded-md border border-input bg-background px-2 text-sm">
                                <span className="flex min-w-0 items-center gap-2">
                                    <User className="h-4 w-4 shrink-0" />
                                    <span className="truncate">
                                        {selected.displayName}
                                    </span>
                                </span>
                                <button
                                    type="button"
                                    disabled={disabled}
                                    aria-label={`Remove ${selected.displayName}`}
                                    className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
                                    onClick={clear}
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        ) : (
                            <input
                                ref={ref}
                                type="text"
                                role="combobox"
                                aria-expanded={isListShown}
                                aria-controls={listId}
                                aria-autocomplete="list"
                                autoComplete="off"
                                disabled={disabled}
                                placeholder={placeholder}
                                value={query}
                                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                                onChange={(event) => {
                                    setQuery(event.target.value);
                                    setIsOpen(true);
                                }}
                                onFocus={() => setIsOpen(true)}
                                onKeyDown={handleKeyDown}
                            />
                        )}
                    </div>
                </PopoverAnchor>

                <PopoverContent
                    align="start"
                    // The listbox inside is the popup; the wrapper itself is not a dialog.
                    role="presentation"
                    className="max-h-64 w-[var(--radix-popover-trigger-width)] min-w-56 overflow-auto p-0 text-sm"
                    // Focus stays in the input so the user can keep typing.
                    onOpenAutoFocus={(event) => event.preventDefault()}
                    onCloseAutoFocus={(event) => event.preventDefault()}
                    onInteractOutside={(event) => {
                        if (
                            containerRef.current?.contains(event.target as Node)
                        ) {
                            event.preventDefault();
                        }
                    }}
                >
                    <ul
                        ref={listRef}
                        id={listId}
                        role="listbox"
                        className="py-1"
                        // Keeps focus in the input so choosing does not count as leaving the picker.
                        onMouseDown={(event) => event.preventDefault()}
                    >
                        {!isSearchable && options.length > 0 && (
                            <li className="px-3 py-1 text-xs font-medium text-muted-foreground">
                                Suggested
                            </li>
                        )}
                        {options.map((person, index) => (
                            <li
                                key={person.id}
                                role="option"
                                aria-selected={index === activeIndex}
                                className={cn(
                                    'flex cursor-pointer flex-col px-3 py-1.5',
                                    index === activeIndex &&
                                        'bg-accent text-accent-foreground',
                                )}
                                onMouseEnter={() => setActiveIndex(index)}
                                onClick={() => choose(person)}
                            >
                                <span className="font-medium">
                                    {person.displayName}
                                </span>
                                {(person.jobTitle || person.mail) && (
                                    <span className="truncate text-xs text-muted-foreground">
                                        {[person.jobTitle, person.department]
                                            .filter(Boolean)
                                            .join(', ') || person.mail}
                                    </span>
                                )}
                            </li>
                        ))}
                        {options.length === 0 && emptyMessage && (
                            <li className="px-3 py-1.5 text-muted-foreground">
                                {emptyMessage}
                            </li>
                        )}
                    </ul>
                </PopoverContent>
            </Popover>
        );
    },
);

PeoplePicker.displayName = 'PeoplePicker';

export default PeoplePicker;
