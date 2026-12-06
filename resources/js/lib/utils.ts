import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const formatDateString = (
    dateString: string | null | undefined,
    verbose: boolean = false,
) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);

    if (verbose) {
        return date.toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
        });
    }

    return date.toLocaleDateString();
};

export const getActiveFeatureFlags = () => {
    const rawFlags = import.meta.env.VITE_FEATURE_FLAGS || '';

    return rawFlags
        .split(',')
        .map((flag: string) => flag.trim()) // Removes surrounding spaces
        .filter((flag: string) => flag.length > 0); // Excludes empty strings
};
