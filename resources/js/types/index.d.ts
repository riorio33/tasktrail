export interface User {
    id: number;
    display_name: string;
    email: string;
    directory_id: string;
    is_admin: boolean;
    tutorial_disabled: boolean;
}

export type PageProps<
    T extends Record<string, unknown> = Record<string, unknown>,
> = T & {
    auth: {
        user: User;
    };
};
