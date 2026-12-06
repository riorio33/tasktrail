import { useQuery } from '@tanstack/react-query';

export const usePersonImage = (directoryId: string) => {
    const { data, error } = useQuery<string>({
        queryKey: ['personImage', directoryId],
        queryFn: async () => {
            // check local storage for the user image
            const cachedImage = localStorage.getItem(
                `userImage:${directoryId}`,
            );
            if (cachedImage) {
                const parsedImage = JSON.parse(cachedImage);
                const oneWeekInMillis = 7 * 24 * 60 * 60 * 1000;
                const isExpired =
                    Date.now() - parsedImage.timestamp > oneWeekInMillis;
                if (!isExpired) {
                    return parsedImage.data;
                }
            }

            const res = await fetch(route('people.photo', directoryId));

            if (!res.ok) {
                throw new Error('Failed to fetch image');
            }

            // convert the image to base64
            const blob = await res.blob();
            const reader = new FileReader();
            reader.readAsDataURL(blob);
            return new Promise<string>((resolve) => {
                reader.onloadend = () => {
                    const base64Image = reader.result as string;
                    // store the image in local storage with timestamp
                    localStorage.setItem(
                        `userImage:${directoryId}`,
                        JSON.stringify({
                            data: base64Image,
                            timestamp: Date.now(),
                        }),
                    );
                    resolve(base64Image);
                };
            });
        },

        enabled: directoryId !== '',
        refetchOnMount: false,
        refetchOnWindowFocus: false,
    });
    return { personImage: data, error };
};
