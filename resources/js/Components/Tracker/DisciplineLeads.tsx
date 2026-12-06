import { TrackerProps } from '../../Pages/Tracker';
import { usePage } from '@inertiajs/react';
import {
    HoverCard,
    HoverCardContent,
    HoverCardTrigger,
} from '@radix-ui/react-hover-card';
import { HelpCircle, PencilRuler } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/Components/ui/button';
import Person from '@/Components/Person';
import ProjectSettings from './ProjectSettings';

const DisciplineLeads = () => {
    const [showProjectSettings, setShowProjectSettings] = useState(false);
    const {
        project: { project_disciplines },
    } = usePage<TrackerProps>().props;

    return (
        <>
            <div className="flex gap-6 overflow-auto opacity-100">
                {project_disciplines.map(({ discipline, lead }) => (
                    <div key={discipline.id} className="flex flex-col gap-2">
                        <span
                            className="max-w-32 overflow-hidden text-ellipsis whitespace-nowrap font-bold"
                            title={`${discipline.title} Lead`}
                        >
                            {discipline.title} Lead:
                        </span>
                        <Person directoryId={lead?.directory_id ?? ''} />
                    </div>
                ))}
                <Button
                    title="Add / Configure Disciplines"
                    variant="secondary"
                    size={
                        project_disciplines.length === 0 ? 'default' : 'default'
                    }
                    className="m-auto text-xs font-bold"
                    onClick={() => setShowProjectSettings(true)}
                >
                    <PencilRuler />
                    {project_disciplines.length === 0
                        ? 'Add / Configure Disciplines'
                        : 'Update'}
                </Button>
                {project_disciplines.length !== 0 ? (
                    <div className="z-50 bg-white">
                        <HoverCard>
                            <HoverCardTrigger>
                                <HelpCircle className="h-4 w-4" />
                            </HoverCardTrigger>
                            <HoverCardContent className="bg-white p-2 shadow-md">
                                <h3 className="text-sm font-bold">
                                    Disciplines
                                </h3>
                                <p>Update the disciplines.</p>
                            </HoverCardContent>
                        </HoverCard>
                    </div>
                ) : (
                    ''
                )}
            </div>
            <ProjectSettings
                open={showProjectSettings}
                onClose={() => setShowProjectSettings(false)}
            />
        </>
    );
};

export default DisciplineLeads;
