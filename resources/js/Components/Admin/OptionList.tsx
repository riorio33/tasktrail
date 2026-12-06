import { TagOption } from '@/types/projects';
import {
    closestCenter,
    DndContext,
    DragEndEvent,
    DragOverlay,
    DragStartEvent,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { memo, useState } from 'react';
import OptionDragOverlay from './OptionDragOverlay';
import SortableOption from './SortableOption';

type OptionListProps = {
    remove?: () => void;
    fieldNamePrefix: string;
    options: TagOption[] | null;
};

export type OptionField = Partial<TagOption> & {
    id: number;
    options: TagOption['options'];
};

const OptionList: React.FC<OptionListProps> = ({
    options,
    fieldNamePrefix,
    remove,
}) => {
    const [optionFields, setOptionFields] = useState<OptionField[]>(
        options && options.length > 0
            ? options
            : [{ id: Date.now(), options: null }],
    );
    const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
    const [activeId, setActiveId] = useState<number | null>(null);

    const sensors = useSensors(
        useSensor(PointerSensor),
        useSensor(KeyboardSensor, {
            coordinateGetter: sortableKeyboardCoordinates,
        }),
    );

    const toggleHasChildren = (index: number) => {
        setOptionFields((prev) => {
            return [
                ...prev.slice(0, index),
                {
                    ...prev[index],
                    options: prev[index].options ? null : [],
                },
                ...prev.slice(index + 1),
            ];
        });
    };

    const addOption = (index: number) => {
        setOptionFields((prev) => {
            return [
                ...prev.slice(0, index + 1),
                {
                    id: Date.now(),
                    options: null,
                },
                ...prev.slice(index + 1),
            ];
        });
    };

    const removeOption = (id: number) => {
        if (optionFields.length === 1) remove?.();
        setOptionFields(optionFields.filter((field) => field.id !== id));
    };

    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        setActiveId(active.id as number);
    };

    const handleDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;

        if (over && active.id !== over.id) {
            setOptionFields((items) => {
                const oldIndex = items.findIndex(
                    (item) => item.id === active.id,
                );
                const newIndex = items.findIndex((item) => item.id === over.id);

                return arrayMove(items, oldIndex, newIndex);
            });
        }

        setActiveId(null);
    };

    const activeOption = optionFields.find((option) => option.id === activeId);

    return (
        <div className="mt-4 pl-4">
            <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <div className="relative">
                    {activeId && (
                        <div className="pointer-events-none absolute -inset-2 rounded-md border-2 border-dashed border-amber-500" />
                    )}
                    <SortableContext
                        items={optionFields.map((option) => option.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {optionFields.map((option, index) => {
                            const canRemove = Boolean(remove) || index > 0;
                            return (
                                <SortableOption
                                    key={option.id}
                                    option={option}
                                    index={index}
                                    canRemove={canRemove}
                                    fieldNamePrefix={fieldNamePrefix}
                                    toggleHasChildren={toggleHasChildren}
                                    addOption={addOption}
                                    removeOption={removeOption}
                                    focusedIndex={focusedIndex}
                                    setFocusedIndex={setFocusedIndex}
                                    isDragging={option.id === activeId}
                                />
                            );
                        })}
                    </SortableContext>
                </div>
                <DragOverlay>
                    {activeOption ? (
                        <OptionDragOverlay option={activeOption} />
                    ) : null}
                </DragOverlay>
            </DndContext>
        </div>
    );
};

export default memo(OptionList);
