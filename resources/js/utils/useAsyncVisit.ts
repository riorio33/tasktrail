import { router } from '@inertiajs/react';
import { useCallback, useState } from 'react';

const useAsyncVisit = () => {
    const [status, setStatus] = useState('idle');

    const visit = useCallback(
        (...[href, options]: Parameters<typeof router.visit>) =>
            router.visit(href, {
                preserveState: true,
                preserveScroll: true,
                async: true,
                ...options,
                onStart: (visit) => {
                    setStatus('loading');
                    options?.onStart?.(visit);
                },
                onCancel: () => {
                    setStatus('idle');
                    options?.onCancel?.();
                },
                onSuccess: (visit) => {
                    setStatus('success');
                    options?.onSuccess?.(visit);
                },
                onError: (errors) => {
                    setStatus('error');
                    options?.onError?.(errors);
                },
            }),
        [router, setStatus],
    );

    return {
        visit,
        isLoading: status === 'loading',
        isSuccess: status === 'success',
        isError: status === 'error',
    };
};

export default useAsyncVisit;
