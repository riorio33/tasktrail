import { Button } from '@/Components/ui/button';
import { router, usePage } from '@inertiajs/react';
import { CirclePlus } from 'lucide-react';

type AddAStageProps = {
    stageCount: number;
};

const AddAStage = ({ stageCount }: AddAStageProps) => {
    const { projectCode } = usePage().props;

    const handleAddStage = () => {
        router.post(
            route('tasktrail.stage.store'),
            {
                project_code: projectCode as string,
                title: 'New stage',
                listOrder: stageCount,
            },
            {
                preserveState: true,
                preserveScroll: true,
                except: ['statuses', 'projectCategories'],
            },
        );
    };

    return (
        <Button
            onClick={handleAddStage}
            variant="outline"
            className="flex h-14 w-14 items-center justify-center rounded-3xl border-2 bg-white p-0 shadow-md"
            aria-label="Add a new stage"
        >
            <CirclePlus style={{ width: '1.5rem', height: '1.5rem' }} />
        </Button>
    );
};

export default AddAStage;
