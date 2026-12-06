import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RenderOptions, render as rtlRender } from '@testing-library/react';
import React, { ReactElement } from 'react';
import { Toaster } from 'sonner';
import { vi } from 'vitest';
import MainModal from '../Components/Modal/MainModal';
import { DirectoryPerson } from '../Components/People/PeoplePicker';
import { LockStageProvider } from '../contexts/lockStageContext';
import { ModalProvider } from '../contexts/modalContext';

type ProvidersProps = {
    children: React.ReactNode;
};

const Providers = ({ children }: ProvidersProps) => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
        },
    });

    return (
        <QueryClientProvider client={queryClient}>
            <LockStageProvider>
                <ModalProvider>
                    {children}
                    <Toaster />
                    <MainModal />
                </ModalProvider>
            </LockStageProvider>
        </QueryClientProvider>
    );
};

export * from '@testing-library/react';

/** Makes the staff directory search return these people; every other request finds nothing. */
export const mockPeopleSearch = (people: DirectoryPerson[]) => {
    vi.mocked(fetch).mockImplementation(async (input) => {
        const isSearch = new URL(String(input)).pathname === '/people';

        return {
            ok: isSearch,
            json: async () => (isSearch ? people : null),
        } as Response;
    });
};

export const render = (component: ReactElement, options?: RenderOptions) => {
    return rtlRender(component, {
        wrapper: (props) => <Providers {...props}>{props.children}</Providers>,
        ...options,
    });
};
