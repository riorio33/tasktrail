import { ActionLog } from '@/types/projects';
import { router } from '@inertiajs/react';
import AddConsult from './AddConsult';
import Person from '@/Components/Person';

type ExpertsConsultedProps = {
    actionLog: ActionLog;
};
const ExpertsConsulted = ({ actionLog }: ExpertsConsultedProps) => {
    return (
        <div className="max-w-[240px]">
            <AddConsult
                header={
                    <h1 className="text-xl font-semibold tracking-tight">
                        Experts Consulted
                    </h1>
                }
                onAdd={(person) => {
                    router.post(route('tasktrail.expert-consult.store'), {
                        action_log_id: actionLog.id,
                        staff_member: {
                            directory_id: person.id,
                            display_name: person.displayName,
                            email: person.mail,
                        },
                    });
                }}
            />

            <div className="flex flex-col gap-2">
                {actionLog.experts.map((expert) => (
                    <Person
                        key={expert.id}
                        directoryId={expert.directory_id}
                        onRemove={() => {
                            router.delete(
                                route(
                                    'tasktrail.expert-consult.destroy',
                                    expert.pivot.id,
                                ),
                            );
                        }}
                    />
                ))}
            </div>
        </div>
    );
};

export default ExpertsConsulted;
