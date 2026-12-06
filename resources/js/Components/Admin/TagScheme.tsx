import { Badge } from '@/Components/ui/badge';
import { CardContent } from '@/Components/ui/card';
import { Collapsible, CollapsibleContent } from '@/Components/ui/collapsible';
import { TagOption, TagScheme } from '@/types/projects';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { MouseEvent as ReactMouseEvent, useState } from 'react';

const TagSchemeViewer = ({ data }: { data: TagScheme }) => {
    const [expandedTags, setExpandedTags] = useState<Record<number, boolean>>(
        {},
    );
    const [expandedOptions, setExpandedOptions] = useState<
        Record<number, boolean>
    >({});

    const toggleTag = (tagId: number) => {
        setExpandedTags((prev) => ({
            ...prev,
            [tagId]: !prev[tagId],
        }));
    };

    const toggleOption = (
        optionId: number,
        e: ReactMouseEvent<HTMLButtonElement, MouseEvent>,
    ) => {
        if (e) {
            e.preventDefault();
            e.stopPropagation();
        }

        setExpandedOptions((prev) => ({
            ...prev,
            [optionId]: !prev[optionId],
        }));
    };

    const countLeafOptions = (options: TagOption[] | null) => {
        let count = 0;
        options?.forEach((option) => {
            if (!option.options || option.options.length === 0) {
                count += 1;
            } else {
                count += countLeafOptions(option.options);
            }
        });

        return count;
    };

    // Recursive component to render options
    const RenderOption = ({ option }: { option: TagOption }) => {
        const hasChildren = option.options && option.options.length > 0;

        return (
            <div className="mt-1">
                <div className="flex items-center">
                    {hasChildren ? (
                        <button
                            className="flex items-center rounded p-1 hover:bg-gray-50"
                            onClick={(e) => toggleOption(option.id, e)}
                        >
                            {expandedOptions[option.id] ? (
                                <ChevronDown
                                    size={14}
                                    className="text-gray-500"
                                />
                            ) : (
                                <ChevronRight
                                    size={14}
                                    className="text-gray-500"
                                />
                            )}
                        </button>
                    ) : (
                        <div className="w-6" />
                    )}

                    <div className="flex w-full items-center justify-between text-sm">
                        <span>{option.value}</span>
                        {option.default && (
                            <Badge variant="outline" className="ml-2 text-xs">
                                Default
                            </Badge>
                        )}
                    </div>
                </div>

                {hasChildren && (
                    <Collapsible
                        open={expandedOptions[option.id]}
                        className="ml-6"
                    >
                        <CollapsibleContent>
                            {option.options?.map((childOption) => (
                                <RenderOption
                                    key={childOption.id}
                                    option={childOption}
                                />
                            ))}
                        </CollapsibleContent>
                    </Collapsible>
                )}
            </div>
        );
    };

    return (
        <CardContent className="pt-0">
            {data.tags?.map((tag) => (
                <Collapsible
                    key={tag.id}
                    open={expandedTags[tag.id]}
                    onOpenChange={() => toggleTag(tag.id)}
                    className="mb-2"
                >
                    <div
                        className="flex w-full cursor-pointer items-center justify-between rounded-md p-2 hover:bg-gray-50"
                        onClick={() => toggleTag(tag.id)}
                    >
                        <div className="flex items-center">
                            {expandedTags[tag.id] ? (
                                <ChevronDown size={16} />
                            ) : (
                                <ChevronRight size={16} />
                            )}
                            <span className="ml-1 text-base font-medium">
                                {tag.name}
                            </span>
                        </div>
                        <div className="flex items-center">
                            <Badge variant="secondary" className="mr-2 text-xs">
                                {countLeafOptions(tag.options)} options
                            </Badge>
                            {tag.other_allowed && (
                                <Badge variant="outline" className="text-xs">
                                    Custom allowed
                                </Badge>
                            )}
                        </div>
                    </div>
                    <CollapsibleContent className="pl-6 pt-1">
                        {tag.options?.map((option) => (
                            <RenderOption key={option.id} option={option} />
                        ))}
                    </CollapsibleContent>
                </Collapsible>
            ))}
        </CardContent>
    );
};

export default TagSchemeViewer;
