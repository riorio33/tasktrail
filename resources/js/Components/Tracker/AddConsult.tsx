import PeoplePicker, {
    DirectoryPerson,
} from '@/Components/People/PeoplePicker';
import { Button } from '@/Components/ui/button';
import { Plus, X } from 'lucide-react';
import { ReactNode, useState } from 'react';

type AddConsultProps = {
    onAdd: (person: DirectoryPerson) => void;
    header: ReactNode;
};

const AddConsult = ({ onAdd, header }: AddConsultProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [addedCount, setAddedCount] = useState(0);

    return (
        <div className="mb-4 flex max-w-[240px] flex-col gap-4">
            <div className="flex items-center justify-between">
                {header}
                <Button
                    size="icon"
                    variant="outline"
                    onClick={() => setIsOpen(!isOpen)}
                >
                    {!isOpen ? <Plus /> : <X />}
                </Button>
            </div>
            {isOpen ? (
                <PeoplePicker
                    // A fresh picker after each choice leaves it empty for the next person.
                    key={addedCount}
                    selectionChanged={(e) => {
                        if (e.detail[0]) {
                            onAdd(e.detail[0]);
                            setAddedCount(addedCount + 1);
                        }
                    }}
                    placeholder="Search"
                />
            ) : null}
        </div>
    );
};

export default AddConsult;
