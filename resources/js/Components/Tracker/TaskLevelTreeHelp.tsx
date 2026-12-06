import { HelpCircle } from 'lucide-react';
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from '@/Components/ui/hover-card';

const TaskLevelTreeHelp = () => (
    <HoverCard>
        <HoverCardTrigger>
            <HelpCircle className="h-6 w-6" />
        </HoverCardTrigger>
        <HoverCardContent>
            <h3 className="text-lg">Instructions</h3>
            <p>Drag and drop to reorder.</p>
            <p>Double click to edit. </p>
            <p>Hover over item for additional controls.</p>
        </HoverCardContent>
    </HoverCard>
);

export default TaskLevelTreeHelp;
