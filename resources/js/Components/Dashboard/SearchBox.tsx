import React from 'react';
import { Checkbox } from '@/Components/ui/checkbox';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';

type SearchBoxProps = {
    searchState: {
        searchString: string;
        showOnlyProjectsWithActions: boolean;
        showOnlyProjectsWithIncomplete: boolean;
        showOnlyProjectsWithMeAsPMorPD: boolean;
    };
    setSearchState: React.Dispatch<
        React.SetStateAction<{
            searchString: string;
            showOnlyProjectsWithActions: boolean;
            showOnlyProjectsWithIncomplete: boolean;
            showOnlyProjectsWithMeAsPMorPD: boolean;
        }>
    >;
};
const SearchBox = ({ searchState, setSearchState }: SearchBoxProps) => {
    return (
        <div>
            <div className="my-4 flex items-center gap-6">
                <div className="w-60">
                    <Input
                        type="text"
                        placeholder="Filter by title, code or person"
                        value={searchState?.searchString}
                        onChange={(e) => {
                            setSearchState({
                                ...searchState,
                                searchString: e.target.value,
                            });
                            history.replaceState(null, '', '?');
                        }}
                    />
                </div>
                <div className="flex items-center space-x-2">
                    <Checkbox
                        id="projectsWithActions"
                        checked={searchState.showOnlyProjectsWithActions}
                        onCheckedChange={(checked) =>
                            setSearchState({
                                ...searchState,
                                showOnlyProjectsWithActions: !!checked,
                            })
                        }
                    />
                    <Label htmlFor="projectsWithActions">
                        Only show projects with tasks
                    </Label>
                </div>
                <div className="flex items-center space-x-2">
                    <Checkbox
                        id="projectsWithIncomplete"
                        checked={searchState.showOnlyProjectsWithIncomplete}
                        onCheckedChange={(checked) =>
                            setSearchState({
                                ...searchState,
                                showOnlyProjectsWithIncomplete: !!checked,
                            })
                        }
                    />
                    <Label htmlFor="projectsWithIncomplete">
                        Only show projects with incomplete tasks
                    </Label>
                </div>
                <div className="flex items-center space-x-2">
                    <Checkbox
                        id="projectsWithMeAsPMorPD"
                        checked={searchState.showOnlyProjectsWithMeAsPMorPD}
                        onCheckedChange={(checked) =>
                            setSearchState({
                                ...searchState,
                                showOnlyProjectsWithMeAsPMorPD: !!checked,
                            })
                        }
                    />
                    <Label htmlFor="projectsWithMeAsPMorPD">
                        Only show projects where I am PM or PD
                    </Label>
                </div>
            </div>
        </div>
    );
};

export default SearchBox;
