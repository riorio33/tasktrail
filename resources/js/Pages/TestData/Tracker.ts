import { User } from '@/types';
import { Discipline } from '@/types/projects';

export const disciplines: Discipline[] = [
    {
        id: 1,
        title: 'Mechanical',
        stub: 'mechanical',
        created_at: undefined,
        updated_at: undefined,
    },
    {
        id: 2,
        title: 'Structural',
        stub: 'structural',
        created_at: undefined,
        updated_at: undefined,
    },
    {
        id: 3,
        title: 'Electrical',
        stub: 'electrical',
        created_at: undefined,
        updated_at: undefined,
    },
    {
        id: 4,
        title: 'Public Health',
        stub: 'publichealth',
        created_at: undefined,
        updated_at: undefined,
    },
    {
        id: 5,
        title: 'Civil',
        stub: 'civil',
        created_at: undefined,
        updated_at: undefined,
    },
];

export const user: User = {
    id: 261,
    directory_id: '00000000-0000-4000-8000-000000000257',
    email: 'morgan.lee@example.com',
    display_name: 'Morgan Lee',
    is_admin: false,
    tutorial_disabled: false,
};
