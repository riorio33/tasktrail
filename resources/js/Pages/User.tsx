import { Head, router } from '@inertiajs/react';
import PersonCard from '@/Components/People/PersonCard';
import { usePersonDetails } from '@/apis/usePersonDetails';
import { usePersonImage } from '@/apis/usePersonImage';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import ActionCard from '../Components/Tracker/ActionCard';
import ProjectActions from '../Components/User/ProjectActions';
import { User } from '@/types';
import { ActionLog, Status } from '@/types/projects';
import { Actions } from '@/types/user';

type UserProps = {
    user: User;
    statuses: Status[];
    actions: Actions;
    actionLog?: ActionLog;
};

export default function UserPage({
    user,
    actions,
    actionLog,
    statuses,
}: UserProps) {
    const { person } = usePersonDetails(user.directory_id);
    const { personImage } = usePersonImage(user.directory_id);
    return (
        <AuthenticatedLayout>
            <Head title="User" />
            <div className="mx-auto mt-10 max-w-4xl">
                {person && (
                    <div className="flex items-center gap-4">
                        <PersonCard
                            person={person}
                            personImage={personImage}
                            variant="profile"
                        />
                    </div>
                )}
                <ProjectActions actions={actions} statuses={statuses} />
                {actionLog && (
                    <ActionCard
                        open={true}
                        onOpenChange={() =>
                            router.visit(
                                window.location.href.replace(/\?(.*)/, ''),
                                {
                                    preserveScroll: true,
                                    preserveState: true,
                                    replace: true,
                                },
                            )
                        }
                        actionLog={actionLog}
                    />
                )}
            </div>
        </AuthenticatedLayout>
    );
}
