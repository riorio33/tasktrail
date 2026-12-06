import {
    mockPeopleSearch,
    render,
    screen,
    waitFor,
    within,
} from '@/lib/testUtils';
import { Project } from '@/types/projects';
import * as mutateTable from '@/utils/mutateTable';
import userEvent from '@testing-library/user-event';
import ActionsTable from '../ActionsTable';
import { data, statusData, taskLevelData } from '../TestData/ActionsTable';

describe('Tracker Actions Table', () => {
    it('renders the table', async () => {
        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );
        await screen.findAllByRole('row');
    });

    it('updates multiple selected rows when category is changed', async () => {
        // Tracks calls to mutateBulk
        const mutateBulkSpy = vi.spyOn(mutateTable, 'mutateBulk');

        // scrollIntoView is not implemented in JSDOM but used by radix-ui, so we mock it
        window.HTMLElement.prototype.scrollIntoView = function () {};

        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const user = userEvent.setup();

        // Finds all checkboxes to select specific rows
        const checkboxes = await screen.findAllByRole('checkbox', {
            name: /select row/i,
        });

        // Selects multiple rows
        await user.click(checkboxes[0]);
        await user.click(checkboxes[1]);

        // Verifies that the checkboxes are checked
        await waitFor(() => {
            expect(checkboxes[0]).toBeChecked();
            expect(checkboxes[1]).toBeChecked();
        });

        // Finds and clicks on the first category cell to edit it
        const firstCheckboxRow = checkboxes[0].closest('tr');
        const firstSelectedCategoryCell = within(firstCheckboxRow!).getByRole(
            'cell',
            { name: 'Alter category' },
        );

        await user.click(firstSelectedCategoryCell);

        // Finds the options and selects "Coordination" category
        const categoryOptions = screen.getByRole('listbox');
        const coordinationOption =
            within(categoryOptions).getByText('Coordination');
        await userEvent.click(coordinationOption);

        // Verify mutateBulk was called
        await waitFor(() => {
            expect(mutateBulkSpy).toHaveBeenCalledTimes(1);
        });

        // Ensure the mutation is called with the correct arguments
        const callArgs = mutateBulkSpy.mock.calls[0][0];
        expect(callArgs).toHaveLength(2);
        expect(callArgs).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: expect.any(Number),
                    category: 'Coordination',
                }),
                expect.objectContaining({
                    id: expect.any(Number),
                    category: 'Coordination',
                }),
            ]),
        );

        // Simulates the server response by updating the data
        const updatedData: Project = {
            ...data,
            action_logs: data.action_logs.map((item, index) => {
                const mutatedIds = callArgs.map((arg) => arg.id);
                if (mutatedIds.includes(item.id)) {
                    return { ...item, category: 'Coordination' };
                }
                return item;
            }),
        };

        // Re-render with updated data
        render(
            <ActionsTable
                data={updatedData}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        // Verify UI updates
        await waitFor(() => {
            const coordinationCells = screen.getAllByText('Coordination');
            expect(coordinationCells.length).toBeGreaterThanOrEqual(2); // Assumes there are initially at no rows with the Coordination category in test data
        });

        // Verify edit mode is closed by checking for combobox absence
        expect(
            within(firstSelectedCategoryCell).queryByRole('combobox'),
        ).not.toBeInTheDocument();
    });

    it('updates multiple selected rows when priority is changed', async () => {
        const mutateBulkSpy = vi.spyOn(mutateTable, 'mutateBulk');
        window.HTMLElement.prototype.scrollIntoView = function () {};

        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const user = userEvent.setup();
        const checkboxes = await screen.findAllByRole('checkbox', {
            name: /select row/i,
        });

        await user.click(checkboxes[0]);
        await user.click(checkboxes[1]);

        await waitFor(() => {
            expect(checkboxes[0]).toBeChecked();
            expect(checkboxes[1]).toBeChecked();
        });

        const firstCheckboxRow = checkboxes[0].closest('tr');
        const firstSelectedPriorityCell = within(firstCheckboxRow!).getByRole(
            'cell',
            { name: 'Alter priority' },
        );

        await user.click(firstSelectedPriorityCell);

        const priorityOptions = screen.getByRole('listbox');
        const highOption = within(priorityOptions).getByText('High');
        await userEvent.click(highOption);

        await waitFor(() => {
            expect(mutateBulkSpy).toHaveBeenCalledTimes(1);
        });

        const callArgs = mutateBulkSpy.mock.calls[0][0];
        expect(callArgs).toHaveLength(2);
        expect(callArgs).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: expect.any(Number),
                    priority: 'High',
                }),
                expect.objectContaining({
                    id: expect.any(Number),
                    priority: 'High',
                }),
            ]),
        );
    });

    it('updates multiple selected rows when status is changed', async () => {
        const mutateBulkSpy = vi.spyOn(mutateTable, 'mutateBulk');
        window.HTMLElement.prototype.scrollIntoView = function () {};

        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const user = userEvent.setup();
        const checkboxes = await screen.findAllByRole('checkbox', {
            name: /select row/i,
        });

        await user.click(checkboxes[0]);
        await user.click(checkboxes[1]);

        await waitFor(() => {
            expect(checkboxes[0]).toBeChecked();
            expect(checkboxes[1]).toBeChecked();
        });

        const firstCheckboxRow = checkboxes[0].closest('tr');
        const firstSelectedStatusCell = within(firstCheckboxRow!).getByRole(
            'cell',
            { name: 'Alter status' },
        );

        await user.click(firstSelectedStatusCell);

        const statusOptions = screen.getByRole('listbox');
        const completedOption = within(statusOptions).getByText('Completed');
        await userEvent.click(completedOption);

        await waitFor(() => {
            expect(mutateBulkSpy).toHaveBeenCalledTimes(1);
        });

        const callArgs = mutateBulkSpy.mock.calls[0][0];
        expect(callArgs).toHaveLength(2);
        expect(callArgs).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: expect.any(Number),
                    status_id: expect.any(Number),
                }),
                expect.objectContaining({
                    id: expect.any(Number),
                    status_id: expect.any(Number),
                }),
            ]),
        );
    });

    it('updates multiple selected rows when discipline is changed', async () => {
        const mutateBulkSpy = vi.spyOn(mutateTable, 'mutateBulk');
        window.HTMLElement.prototype.scrollIntoView = function () {};

        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const user = userEvent.setup();
        const checkboxes = await screen.findAllByRole('checkbox', {
            name: /select row/i,
        });

        await user.click(checkboxes[0]);
        await user.click(checkboxes[1]);

        await waitFor(() => {
            expect(checkboxes[0]).toBeChecked();
            expect(checkboxes[1]).toBeChecked();
        });

        const firstCheckboxRow = checkboxes[0].closest('tr');
        const firstSelectedDisciplineCell = within(firstCheckboxRow!).getByRole(
            'cell',
            { name: 'Alter discipline' },
        );

        await user.click(firstSelectedDisciplineCell);

        const disciplineOptions = screen.getByRole('listbox');
        const structuralOption =
            within(disciplineOptions).getByText('Structural');
        await userEvent.click(structuralOption);

        await waitFor(() => {
            expect(mutateBulkSpy).toHaveBeenCalledTimes(1);
        });

        const callArgs = mutateBulkSpy.mock.calls[0][0];
        expect(callArgs).toHaveLength(2);
        expect(callArgs).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: expect.any(Number),
                    discipline_id: expect.any(Number),
                }),
                expect.objectContaining({
                    id: expect.any(Number),
                    discipline_id: expect.any(Number),
                }),
            ]),
        );
    });

    it('updates multiple selected rows when stage is changed', async () => {
        const mutateBulkSpy = vi.spyOn(mutateTable, 'mutateBulk');
        window.HTMLElement.prototype.scrollIntoView = function () {};

        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const user = userEvent.setup();
        const checkboxes = await screen.findAllByRole('checkbox', {
            name: /select row/i,
        });

        await user.click(checkboxes[0]);
        await user.click(checkboxes[1]);

        await waitFor(() => {
            expect(checkboxes[0]).toBeChecked();
            expect(checkboxes[1]).toBeChecked();
        });

        const firstCheckboxRow = checkboxes[0].closest('tr');
        const firstSelectedStageCell = within(firstCheckboxRow!).getByRole(
            'cell',
            { name: 'Alter stage' },
        );

        await user.click(firstSelectedStageCell);

        const stageOptions = screen.getByRole('listbox');

        const designOption = within(stageOptions).getByText('Inception');
        await userEvent.click(designOption);

        await waitFor(() => {
            expect(mutateBulkSpy).toHaveBeenCalledTimes(1);
        });

        const callArgs = mutateBulkSpy.mock.calls[0][0];
        expect(callArgs).toHaveLength(2);
        expect(callArgs).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: expect.any(Number),
                    stage_id: 117,
                }),
                expect.objectContaining({
                    id: expect.any(Number),
                    stage_id: 117,
                }),
            ]),
        );
    });

    it('updates multiple selected rows when task plan status is changed', async () => {
        const mutateBulkSpy = vi.spyOn(mutateTable, 'mutateBulk');
        window.HTMLElement.prototype.scrollIntoView = function () {};

        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const user = userEvent.setup();
        const checkboxes = await screen.findAllByRole('checkbox', {
            name: /select row/i,
        });

        await user.click(checkboxes[0]);
        await user.click(checkboxes[1]);

        await waitFor(() => {
            expect(checkboxes[0]).toBeChecked();
            expect(checkboxes[1]).toBeChecked();
        });

        const firstCheckboxRow = checkboxes[0].closest('tr');
        const firstSelectedTaskPlanCell = within(firstCheckboxRow!).getByRole(
            'cell',
            { name: 'Alter task plan' },
        );

        await user.click(firstSelectedTaskPlanCell);

        const taskPlanOptions = screen.getByRole('listbox');
        const inProgressOption =
            within(taskPlanOptions).getByText('In progress');
        await userEvent.click(inProgressOption);

        await waitFor(() => {
            expect(mutateBulkSpy).toHaveBeenCalledTimes(1);
        });

        const callArgs = mutateBulkSpy.mock.calls[0][0];
        expect(callArgs).toHaveLength(2);
        expect(callArgs).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: expect.any(Number),
                    task_plan: 'In progress',
                }),
                expect.objectContaining({
                    id: expect.any(Number),
                    task_plan: 'In progress',
                }),
            ]),
        );
    });

    it('updates multiple selected rows when date is changed', async () => {
        const mutateBulkSpy = vi.spyOn(mutateTable, 'mutateBulk');
        window.HTMLElement.prototype.scrollIntoView = function () {};

        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const user = userEvent.setup();
        const checkboxes = await screen.findAllByRole('checkbox', {
            name: /select row/i,
        });

        await user.click(checkboxes[0]);
        await user.click(checkboxes[1]);

        await waitFor(() => {
            expect(checkboxes[0]).toBeChecked();
            expect(checkboxes[1]).toBeChecked();
        });

        const firstCheckboxRow = checkboxes[0].closest('tr');
        const firstSelectedDateCell = within(firstCheckboxRow!).getByRole(
            'cell',
            { name: 'Alter date' },
        );

        await user.click(firstSelectedDateCell);

        // Find and click on a date in the calendar
        const calendar = screen.getByRole('grid');
        const dateButton = within(calendar).getByRole('gridcell', {
            name: '15',
        });
        await user.click(dateButton);

        await waitFor(() => {
            expect(mutateBulkSpy).toHaveBeenCalledTimes(1);
        });

        const now = new Date();
        const expectedDate = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-15`;

        const callArgs = mutateBulkSpy.mock.calls[0][0];
        expect(callArgs).toHaveLength(2);
        expect(callArgs).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: expect.any(Number),
                    actionby_date: expectedDate,
                }),
                expect.objectContaining({
                    id: expect.any(Number),
                    actionby_date: expectedDate,
                }),
            ]),
        );
    });

    it('updates multiple selected rows when staff assignment is changed', async () => {
        const mutateBulkSpy = vi.spyOn(mutateTable, 'mutateBulk');
        window.HTMLElement.prototype.scrollIntoView = function () {};

        mockPeopleSearch([
            {
                id: 'test-user-id',
                displayName: 'Test User',
                mail: 'test@example.com',
            },
        ]);

        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const user = userEvent.setup();
        const checkboxes = await screen.findAllByRole('checkbox', {
            name: /select row/i,
        });

        await user.click(checkboxes[0]);
        await user.click(checkboxes[1]);

        await waitFor(() => {
            expect(checkboxes[0]).toBeChecked();
            expect(checkboxes[1]).toBeChecked();
        });

        const firstCheckboxRow = checkboxes[0].closest('tr');
        const firstSelectedStaffCell = within(firstCheckboxRow!).getByRole(
            'cell',
            { name: 'Alter assignee' },
        );

        await user.click(firstSelectedStaffCell);

        await user.type(
            await screen.findByPlaceholderText('Assign a person...'),
            'Test',
        );
        await user.click(
            await screen.findByRole('option', { name: /Test User/ }),
        );

        await waitFor(() => {
            expect(mutateBulkSpy).toHaveBeenCalledTimes(1);
        });

        const callArgs = mutateBulkSpy.mock.calls[0][0];
        expect(callArgs).toHaveLength(2);
        expect(callArgs).toEqual(
            expect.arrayContaining([
                expect.objectContaining({
                    id: expect.any(Number),
                    assignee: expect.objectContaining({
                        directory_id: 'test-user-id',
                        display_name: 'Test User',
                        email: 'test@example.com',
                    }),
                }),
                expect.objectContaining({
                    id: expect.any(Number),
                    assignee: expect.objectContaining({
                        directory_id: 'test-user-id',
                        display_name: 'Test User',
                        email: 'test@example.com',
                    }),
                }),
            ]),
        );
    });

    it('selects / deselects a row when clicked', async () => {
        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );
        const user = userEvent.setup();
        const checkboxes = await screen.findAllByRole('checkbox', {
            name: /select row/i,
        });

        checkboxes.forEach((checkbox) => expect(checkbox).not.toBeChecked());

        user.click(checkboxes[0]);
        await waitFor(() => {
            expect(checkboxes[0]).toBeChecked();
            expect(checkboxes[1]).not.toBeChecked();
        });

        user.click(checkboxes[0]);
        await waitFor(() => {
            checkboxes.forEach((checkbox) =>
                expect(checkbox).not.toBeChecked(),
            );
        });

        checkboxes.forEach((checkbox) => userEvent.click(checkbox));
        await waitFor(() => {
            checkboxes.forEach((checkbox) => expect(checkbox).toBeChecked());
        });
    });

    it('selects only children (at any depth) of a nested expandable row, until next sibling or end', async () => {
        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const user = userEvent.setup();
        const allCheckboxes = await screen.findAllByRole('checkbox');

        user.click(allCheckboxes[2]);
        await waitFor(() => {
            expect(allCheckboxes[0]).toHaveAttribute('aria-checked', 'mixed');
            allCheckboxes
                .slice(1, 5)
                .forEach((box) => expect(box).toBeChecked());
            allCheckboxes
                .slice(5)
                .forEach((box) => expect(box).not.toBeChecked());
        });
    });

    it('correctly sets checked / indeterminate state of expandable rows', async () => {
        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const user = userEvent.setup();
        const allCheckboxes = await screen.findAllByRole('checkbox');

        user.click(allCheckboxes[2]);
        user.click(allCheckboxes[3]);
        await waitFor(() => {
            allCheckboxes
                .slice(0, 3)
                .forEach((box) =>
                    expect(box).toHaveAttribute('aria-checked', 'mixed'),
                );
            expect(allCheckboxes[3]).not.toBeChecked();
            expect(allCheckboxes[4]).toBeChecked();
            allCheckboxes
                .slice(5)
                .forEach((box) => expect(box).not.toBeChecked());
        });
    });

    it('includes a button to copy tasks, disabled by default', async () => {
        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );
        const copyTasksButton = screen.getByRole('button', {
            name: /copy tasks/i,
        });
        expect(copyTasksButton).toBeDisabled();
    });

    it('enables the copy tasks button when some rows are selected', async () => {
        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const user = userEvent.setup();
        const allCheckboxes = await screen.findAllByRole('checkbox');
        user.click(allCheckboxes[2]);

        await waitFor(() => {
            expect(allCheckboxes[2]).toBeChecked();
        });
        expect(
            screen.getByRole('button', { name: /copy tasks/i }),
        ).not.toBeDisabled();
    });

    it('disables the copy tasks button when all rows are deselected', async () => {
        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const user = userEvent.setup();
        const allCheckboxes = await screen.findAllByRole('checkbox');
        user.click(allCheckboxes[2]);

        await waitFor(() => {
            expect(allCheckboxes[2]).toBeChecked();
        });

        user.click(allCheckboxes[2]);
        await waitFor(() => {
            expect(allCheckboxes[2]).not.toBeChecked();
        });

        expect(
            screen.getByRole('button', { name: /copy tasks/i }),
        ).toBeDisabled();
    });
    // NOTE: Dependant on test data consisting of four action logs and the priority values at the time of writing, amend if necessary
    it('sorts priority in the correct order', async () => {
        render(
            <ActionsTable
                data={data}
                statusData={statusData}
                taskLevelData={taskLevelData}
            />,
        );

        const priorityHeader = await screen.findByRole('columnheader', {
            name: /Priority/i,
        });

        let sortButton = within(priorityHeader).getByRole('button', {
            name: /Sorting by default/i,
        });

        const getPriorityTextValues = async () => {
            const rows = await screen.findAllByRole('row');
            return rows.slice(1).flatMap((row, i) => {
                try {
                    const cell = within(row).getByRole('cell', {
                        name: /Priority/i,
                    });
                    const value = cell.textContent?.trim() ?? '';
                    return [value];
                } catch {
                    console.warn(`Row ${i} missing Priority cell — skipped`);
                    return [];
                }
            });
        };

        //Initial (before any clicks)
        const initial = await getPriorityTextValues();
        expect(initial).toEqual(['', 'Medium', 'High', 'Low']);

        //First click — descending
        await userEvent.click(sortButton);
        sortButton = within(priorityHeader).getByRole('button', {
            name: /Sorting by descending/i,
        });
        const descending = await getPriorityTextValues();
        expect(descending).toEqual(['', 'Medium', 'Low', 'High']);

        //Second click — ascending
        await userEvent.click(sortButton);
        sortButton = within(priorityHeader).getByRole('button', {
            name: /Sorting by ascending/i,
        });
        const ascending = await getPriorityTextValues();
        expect(ascending).toEqual(['Medium', '', 'High', 'Low']);
    });
});
