import { router } from '@inertiajs/react';
import { render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import AddAStage from '../AddAStage';

describe('AddAStage', () => {
    const mockStageCount = 5;

    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('renders a button with plus icon', () => {
        render(<AddAStage stageCount={mockStageCount} />);

        // Ensure the button is rendered
        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();

        // Check for an icon in svg form
        expect(button.querySelector('svg')).toBeInTheDocument();
    });

    test('calls router.post with correct order value when clicked', async () => {
        const user = userEvent.setup();

        render(<AddAStage stageCount={mockStageCount} />);

        // Click the button
        await user.click(screen.getByRole('button'));

        // Check if router.post was called with correct args
        expect(router.post).toHaveBeenCalledWith(
            expect.stringContaining('/tasktrail/stage'),
            {
                project_code: '31003',
                title: 'New stage',
                // The order value must be the length of the stages (since values start from 0)
                listOrder: mockStageCount,
            },
            {
                preserveState: true,
                preserveScroll: true,
                except: ['statuses', 'projectCategories'],
            },
        );
    });
});
