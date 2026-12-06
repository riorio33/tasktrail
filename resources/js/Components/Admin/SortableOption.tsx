import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { CornerDownRight, GripVertical, Plus, X } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { Input } from '@/Components/ui/input';
import { Label } from '@/Components/ui/label';
import OptionList, { OptionField } from './OptionList';

const SortableOption = ({
    option,
    index,
    canRemove,
    fieldNamePrefix,
    toggleHasChildren,
    addOption,
    removeOption,
    focusedIndex,
    setFocusedIndex,
    isDragging,
}: {
    option: OptionField;
    index: number;
    canRemove: boolean;
    fieldNamePrefix: string;
    toggleHasChildren: (index: number) => void;
    addOption: (index: number) => void;
    removeOption: (id: number) => void;
    focusedIndex: number | null;
    setFocusedIndex: (index: number | null) => void;
    isDragging?: boolean;
}) => {
    const { attributes, listeners, setNodeRef, transform, transition } =
        useSortable({ id: option.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
    };

    return (
        <div ref={setNodeRef} style={style} className="mt-4">
            <div className="space-y-2">
                <div className="relative w-[300px]">
                    <div className="flex items-center">
                        <div
                            {...attributes}
                            {...listeners}
                            className="mr-2 cursor-grab text-gray-400"
                        >
                            <GripVertical size={18} />
                        </div>
                        <div className="relative flex-1">
                            <Label className="sr-only">Value:</Label>
                            <Input
                                name={`${fieldNamePrefix}[${index}][name]`}
                                className="mt-1 flex-1 rounded-md border py-5"
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        if (e.shiftKey) {
                                            toggleHasChildren(index);
                                        } else {
                                            addOption(index);
                                        }
                                    }
                                }}
                                onFocus={() => setFocusedIndex(index)}
                                onBlur={(e) => {
                                    setFocusedIndex(null);
                                    if (e.target.value === '' && canRemove)
                                        removeOption(option.id);
                                }}
                                defaultValue={option.value}
                                autoFocus={!option.value}
                            />
                            {canRemove ? (
                                <Button
                                    type="button"
                                    onClick={() => removeOption(option.id)}
                                    variant="outline"
                                    className="absolute right-0 top-0 flex h-6 w-6 -translate-y-1/2 translate-x-1/2 transform items-center justify-center rounded-full"
                                    size="icon"
                                >
                                    <X />
                                </Button>
                            ) : null}
                            <Button
                                type="button"
                                onClick={() => addOption(index)}
                                className="absolute bottom-0 left-1/2 flex h-6 w-6 -translate-x-1/2 translate-y-1/2 transform items-center justify-center rounded-full"
                                size="icon"
                            >
                                <Plus />
                            </Button>
                            <Button
                                type="button"
                                disabled={Boolean(option.options)}
                                onClick={() => toggleHasChildren(index)}
                                className="absolute bottom-0 left-1/2 flex h-6 w-6 translate-x-12 translate-y-1/2 transform items-center justify-center rounded-full bg-green-500 text-white"
                                size="icon"
                            >
                                <CornerDownRight />
                            </Button>
                        </div>
                    </div>
                </div>
                {focusedIndex === index ? (
                    <p className="pl-6 pt-3 text-sm text-gray-500">
                        Press Enter to apply, or Shift + Enter to apply and add
                        child
                    </p>
                ) : null}
                {option.options ? (
                    <OptionList
                        options={option.options}
                        remove={() => toggleHasChildren(index)}
                        fieldNamePrefix={`${fieldNamePrefix}[${index}][options]`}
                    />
                ) : null}
            </div>
        </div>
    );
};

export default SortableOption;
