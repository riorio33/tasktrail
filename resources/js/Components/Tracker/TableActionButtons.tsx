import { useState } from 'react';
import ImportModal from '../Modal/ImportModal';
import SettingsModal from '../Modal/SettingsModal';
import { Button } from '@/Components/ui/button';
import TaskTree from './TaskTree';

const TableActionButtons = () => {
    const [showTaskTree, setShowTaskTree] = useState(false);
    return (
        <>
            <Button variant="outline" data-tour="open-task-levels" onClick={() => setShowTaskTree(true)}>
                Project Task Levels
            </Button>
            <ImportModal />
            <SettingsModal />
            {showTaskTree && <TaskTree close={() => setShowTaskTree(false)} />}
        </>
    );
};

export default TableActionButtons;
