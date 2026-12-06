import { ProjectDiscipline } from '@/types/projects';
import { ColumnFilter, ColumnFiltersState } from '@tanstack/react-table';
import React from 'react';
import { Button } from '@/Components/ui/button';

type DisciplineFiltersProps = {
    project_disciplines: ProjectDiscipline[];
    disciplineFilter: ColumnFilter | undefined;
    setFilters: React.Dispatch<React.SetStateAction<ColumnFiltersState>>;
};

const DisciplineFilters = ({
    project_disciplines,
    disciplineFilter,
    setFilters,
}: DisciplineFiltersProps) => {
    return (
        <div className="mr-auto flex gap-2">
            <Button
                variant={
                    !disciplineFilter || !Array.isArray(disciplineFilter.value)
                        ? 'default'
                        : 'secondary'
                }
                onClick={() =>
                    setFilters((prev) =>
                        prev.filter((filter) => filter.id !== 'Discipline'),
                    )
                }
            >
                All
            </Button>
            <div className="ml-4 gap-2">
                {project_disciplines.map(({ discipline }) => {
                    const isCurrentlySelected =
                        Array.isArray(disciplineFilter?.value) &&
                        disciplineFilter.value.includes(discipline?.title);
                    return (
                        <Button
                            className={`mb-2 mr-2 ${isCurrentlySelected ? 'bg-purple-600 hover:bg-purple-500 text-white' : ''}`}

                            variant={
                                isCurrentlySelected ? 'default' : 'secondary'
                            }
                            key={discipline.id}
                            onClick={() => {
                                setFilters((prev) => {
                                    const nonDisciplineFilters = prev.filter(
                                        (filterState) =>
                                            filterState.id !== 'Discipline',
                                    );
                                    let disciplineFilter = prev.find(
                                        (filterState) =>
                                            filterState.id === 'Discipline',
                                    );
                                    if (!disciplineFilter) {
                                        disciplineFilter = {
                                            id: 'Discipline',
                                            value: [discipline.title],
                                        };
                                    } else {
                                        const existingValue =
                                            disciplineFilter.value as
                                            | string[]
                                            | undefined;
                                        disciplineFilter = {
                                            id: 'Discipline',
                                            value: existingValue?.includes(
                                                discipline.title,
                                            )
                                                ? existingValue.filter(
                                                    (value) =>
                                                        value !==
                                                        discipline.title,
                                                )
                                                : [
                                                    ...(existingValue ?? []),
                                                    discipline.title,
                                                ],
                                        };
                                    }

                                    return Array.isArray(
                                        disciplineFilter.value,
                                    ) && disciplineFilter.value.length > 0
                                        ? [
                                            ...nonDisciplineFilters,
                                            disciplineFilter,
                                        ]
                                        : nonDisciplineFilters;
                                });
                            }}
                        >
                            {discipline.title}
                        </Button>
                    );
                })}
            </div>
        </div>
    );
};

export default DisciplineFilters;
