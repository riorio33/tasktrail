import {
    mockPeopleSearch,
    render,
    screen,
    waitFor,
    within,
} from '@/lib/testUtils';
import * as mutateTable from '@/utils/mutateTable';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import ActionCard from './ActionCard';
import { data } from './TestData/ActionsTable';

describe('Action Card', () => {
    it('renders the dialog', async () => {
        const handleOpenChange = vi.fn();

        render(
            <ActionCard
                actionLog={data.action_logs[2]}
                open={true}
                onOpenChange={handleOpenChange}
            />,
        );

        const dialog = await screen.getByRole('dialog');
        expect(dialog).toBeInTheDocument();
    });

    it('updates selected row when staff assignment is changed', async () => {
        const handleOpenChange = vi.fn();
        const mutateSpy = vi.spyOn(mutateTable, 'mutate');
        window.HTMLElement.prototype.scrollIntoView = function () {};

        mockPeopleSearch([
            {
                id: 'test-user-id',
                displayName: 'Test User',
                mail: 'test@example.com',
            },
        ]);

        render(
            <ActionCard
                actionLog={data.action_logs[2]}
                open={true}
                onOpenChange={handleOpenChange}
            />,
        );

        const user = userEvent.setup();

        const assigneeCells = screen.queryAllByLabelText(/Alter assignee/i);

        await user.click(assigneeCells[0]);

        await user.type(
            await screen.findByPlaceholderText('Assign a person...'),
            'Test',
        );
        await user.click(
            await screen.findByRole('option', { name: /Test User/ }),
        );

        await waitFor(() => {
            expect(mutateSpy).toHaveBeenCalledTimes(1);
        });

        const callArgs = mutateSpy.mock.calls[0][0];
        expect(callArgs).toMatchObject({
            id: expect.any(Number),
            assignee: expect.objectContaining({
                directory_id: 'test-user-id',
                display_name: 'Test User',
                email: 'test@example.com',
            }),
        });
    });

    it('updates discipline when changed', async () => {
        const handleOpenChange = vi.fn();
        const mutateSpy = vi.spyOn(mutateTable, 'mutate');

        // Render and keep rerender function
        render(
            <ActionCard
                actionLog={data.action_logs[2]}
                open={true}
                onOpenChange={handleOpenChange}
            />,
        );

        const user = userEvent.setup();

        // Find the discipline cell
        const disciplineCell = screen.getByRole('cell', {
            name: /Alter discipline/i,
        });

        // Open the discipline dropdown
        await user.click(disciplineCell);
        const disciplineOptions = screen.getByRole('listbox');
        const structuralOption =
            within(disciplineOptions).getByText('Structural');

        await user.click(structuralOption);

        await waitFor(() => {
            expect(mutateSpy).toHaveBeenCalledTimes(1);
        });

        const callArgs = mutateSpy.mock.calls[0][0];

        expect(callArgs).toMatchObject({
            id: expect.any(Number),
            discipline_id: expect.any(Number),
        });
    });
});
