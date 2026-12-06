import { ActionLog } from '@/types/projects';
import { router } from '@inertiajs/react';
import AddConsult from './AddConsult';
import Person from '@/Components/Person';

type PeersConsultedProps = {
    actionLog: ActionLog;
};
const PeersConsulted = ({ actionLog }: PeersConsultedProps) => {
    return (
        <div className="max-w-[240px]">
            <AddConsult
                header={
                    <h1 className="text-xl font-semibold tracking-tight">
                        Peers Consulted
                    </h1>
                }
                onAdd={(person) => {
                    router.post(route('tasktrail.peer-consult.store'), {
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
                {actionLog.peers.map((peer) => (
                    <Person
                        key={peer.id}
                        directoryId={peer.directory_id}
                        onRemove={() => {
                            router.delete(
                                route(
                                    'tasktrail.peer-consult.destroy',
                                    peer.pivot.id,
                                ),
                            );
                        }}
                    />
                ))}
            </div>
        </div>
    );
};

export default PeersConsulted;
