import { GripVertical } from 'lucide-react';
import { Input } from '@/Components/ui/input';
import { OptionField } from './OptionList';

const OptionDragOverlay = ({ option }: { option: OptionField }) => {
    return (
        <div className="w-[300px] rounded-md border-2 border-amber-500 bg-white p-2 shadow-lg">
            <div className="flex items-center gap-2">
                <GripVertical size={18} />
                <div className="flex-1">
                    <Input
                        className="rounded-md border p-2"
                        value={option.value || ''}
                        readOnly
                    />
                </div>
            </div>
        </div>
    );
};

export default OptionDragOverlay;
