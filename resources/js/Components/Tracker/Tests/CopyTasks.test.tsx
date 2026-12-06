import { render, screen, waitFor } from '@/lib/testUtils';
import { router } from '@inertiajs/react';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, vi } from 'vitest';
import CopyTasks from '../CopyTasks';

describe('CopyTasks', () => {
    const mockActionLog = {
        id: 1,
        action: 'Task Created',
        timestamp: '2023-01-01T12:00:00Z',
    };

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('disables button when no rows are selected', () => {
        render(<CopyTasks selectedRows={[]} />);

        const button = screen.getByRole('button', { name: /copy tasks/i });
        expect(button).toBeDisabled();
    });

    it('enables button when rows are selected', () => {
        render(
            <>
                <CopyTasks
                    selectedRows={[
                        {
                            original: mockActionLog,
                        } as any,
                    ]}
                />
            </>,
        );

        const button = screen.getByRole('button', { name: /copy tasks/i });
        expect(button).toBeEnabled();
    });

    it('calls router.post with correct payload', async () => {
        render(
            <CopyTasks
                selectedRows={[
                    {
                        original: mockActionLog,
                    } as any,
                ]}
            />,
        );

        const user = userEvent.setup();

        const button = screen.getByRole('button', { name: /copy tasks/i });
        user.click(button);

        await waitFor(() =>
            expect(router.post).toHaveBeenCalledWith(
                expect.stringContaining('/tasktrail/actionlog/bulk'),
                {
                    actionLogs: [mockActionLog],
                },
                expect.objectContaining({
                    async: true,
                    preserveScroll: true,
                    onError: expect.any(Function),
                }),
            ),
        );
    });

    it('displays a toast message on error', async () => {
        render(
            <CopyTasks
                selectedRows={[
                    {
                        original: mockActionLog,
                    } as any,
                ]}
            />,
        );
        const user = userEvent.setup();

        const button = screen.getByRole('button', { name: /copy tasks/i });
        user.click(button);

        await waitFor(() => expect(router.post).toHaveBeenCalled());

        const postCall = (router.post as any).mock.calls[0];
        const options = postCall[2];

        options.onError({ general: 'Something went wrong' });

        await waitFor(() => {
            expect(
                screen.getByText(/something went wrong/i),
            ).toBeInTheDocument();
        });
    });
});
