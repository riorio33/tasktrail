import { ActionLog } from './projects';

export type StaffMember = {
    display_name: string;
    email: string;
    id: number;
    directory_id: string;
    assignedActions?: ActionLog[];
    expertConsults?: (ActionLog & { pivot: { id: number } })[];
    peerConsults?: (ActionLog & { pivot: { id: number } })[];
    is_admin: boolean;
    created_at: string;
    updated_at: string;
};

export type Actions = {
    [projectCode: string]: {
        title: string;
        assigned: ActionLog[];
        checker: ActionLog[];
    };
};
