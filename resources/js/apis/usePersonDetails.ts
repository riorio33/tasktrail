import { useQuery } from '@tanstack/react-query';

export type PersonDetails = {
    id: string;
    displayName: string;
    givenName: string;
    surname: string;
    jobTitle: string;
    department: string;
    mail: string;
    officeLocation: string;
};

export const usePersonDetails = (directoryId: string) => {
    const { data, isError, isLoading } = useQuery<PersonDetails>({
        queryKey: ['personDetails', directoryId],
        queryFn: async () => {
            // check local storage for the user details
            const user = localStorage.getItem(`user:${directoryId}`);
            if (user) {
                const parsedUser = JSON.parse(user);
                const oneWeekInMillis = 7 * 24 * 60 * 60 * 1000;
                const isExpired =
                    Date.now() - parsedUser.timestamp > oneWeekInMillis;
                if (!isExpired) {
                    return parsedUser.data;
                }
            }
            const res = await fetch(route('people.show', directoryId));
            if (!res.ok) {
                throw new Error('Failed to fetch person');
            }
            const json = await res.json();
            // store the user details in local storage with timestamp
            localStorage.setItem(
                `user:${directoryId}`,
                JSON.stringify({ data: json, timestamp: Date.now() }),
            );
            return json;
        },
        // Someone who has not been set has nothing to look up.
        enabled: directoryId !== '',
        refetchOnMount: false,
        refetchOnWindowFocus: false,
    });
    return { person: data, isError, isLoading };
};
