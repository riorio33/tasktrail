import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import MainModal from './Components/Modal/MainModal';
import { LockStageProvider } from './contexts/lockStageContext';
import { ModalProvider } from './contexts/modalContext';
import { appName } from './lib/brand';

const queryClient = new QueryClient();

createInertiaApp({
    title: (title) => (title ? `${title} - ${appName}` : appName),
    resolve: (name) =>
        resolvePageComponent(
            `./Pages/${name}.tsx`,
            import.meta.glob('./Pages/**/!(*.test).tsx'),
        ),
    setup({ el, App, props }) {
        createRoot(el).render(
            <QueryClientProvider client={queryClient}>
                <LockStageProvider>
                    <ModalProvider>
                        <App {...props} />
                        <MainModal />
                    </ModalProvider>
                    <Toaster richColors />
                </LockStageProvider>
            </QueryClientProvider>,
        );
    },
    progress: {
        color: '#B45309',
    },
});
