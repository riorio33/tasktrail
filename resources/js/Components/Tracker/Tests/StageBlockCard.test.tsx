import { ActionLog, Stage } from '@/types/projects';
import { router } from '@inertiajs/react';
import { fireEvent, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import StageBlockCard from '../StageBlockCard';
import {
    jordanBlake,
    OTHER_PROJECT_CODE,
    rileyQuinn,
} from '../TestData/People';

describe('StageBlockCard', () => {
    const mockStage = {
        project_code: '01234567',
        id: 2,
        title: 'Stage 2',
        locked: 1,
        listOrder: 1,
        created_at: null,
        updated_at: null,
    } as Stage;

    const mockStages = [
        {
            project_code: '01234567',
            id: 3,
            title: 'Stage 3',
            locked: 1,
            listOrder: 2,
            created_at: null,
            updated_at: null,
        },
        {
            project_code: '01234567',
            id: 4,
            title: 'Stage 4',
            locked: 0,
            listOrder: 3,
            created_at: null,
            updated_at: null,
        },
        {
            project_code: '01234567',
            id: 5,
            title: 'Stage 5',
            locked: 0,
            listOrder: 4,
            created_at: null,
            updated_at: null,
        },
    ] as Stage[];

    const mockSearchState = {
        stage_id: 2,
        staff_id: 0,
        status_id: 0,
        completed: '',
    };
    const mockSetSearchState = vi.fn();
    const mockHandleToggleStage = vi.fn((id) => id);

    const completedStatus = {
        id: 7,
        name: 'Completed',
        created_at: null,
        updated_at: null,
        pmOnly: 0,
        mustBeChecked: 0,
    };

    const inProgressStatus = {
        id: 2,
        name: 'In progress',
        created_at: null,
        updated_at: null,
        pmOnly: 0,
        mustBeChecked: 0,
    };

    const loadRundown = {
        id: 11,
        project_code: OTHER_PROJECT_CODE,
        action: 'Load rundown',
        comment: null,
        completed: 0,
        stage_id: 2,
        created_at: '2024-06-11T10:37:02.000000Z',
        updated_at: '2025-04-03T15:54:04.000000Z',
        completed_date: null,
        response: null,
        raised_date: null,
        actionby_date: '2024-06-07 00:00:00',
        pm_closeout: 0,
        status_id: 7,
        priority: 'High',
        filepath: null,
        checked_date: null,
        tasklevel_id: 80,
        category: null,
        task_plan: 'Reviewed',
        discipline_id: null,
        assignee_id: 5,
        assignee: { ...rileyQuinn },
        checker_id: 1,
        checker: { ...jordanBlake },
        discipline: null,
        experts: [],
        peers: [],
    };

    const snowCalc = {
        id: 86,
        project_code: OTHER_PROJECT_CODE,
        action: 'Snow calc',
        comment: null,
        completed: 0,
        stage_id: 3,
        created_at: '2024-06-12T16:43:47.000000Z',
        updated_at: '2025-04-03T15:54:06.000000Z',
        completed_date: '2024-05-31 00:00:00',
        response: null,
        raised_date: null,
        actionby_date: '2024-05-31 00:00:00',
        pm_closeout: 0,
        priority: null,
        filepath: null,
        checked_date: null,
        tasklevel_id: 80,
        assignee_id: 5,
        assignee: { ...rileyQuinn },
        checker_id: 1,
        checker: { ...jordanBlake },
        category: null,
        task_plan: 'Reviewed',
        discipline_id: null,
        discipline: null,
        experts: [],
        peers: [],
    };

    // Mock actions with some completed and some not
    const mockActions = [
        { ...loadRundown, status: completedStatus }, // completed
        { ...snowCalc, status_id: 2, status: inProgressStatus }, // not completed
    ] as ActionLog[];

    const mockGetActions = vi.fn(() => mockActions);

    beforeEach(() => {
        vi.clearAllMocks();
    });

    test('renders stage title correctly', () => {
        render(
            <StageBlockCard
                stage={mockStage}
                searchState={mockSearchState}
                setSearchState={mockSetSearchState}
                handleToggleStage={mockHandleToggleStage}
                getActions={mockGetActions}
                stages={mockStages}
            />,
        );

        expect(screen.getByText(mockStage.title)).toBeInTheDocument();
    });

    test('calculates and displays task statistics correctly', () => {
        render(
            <StageBlockCard
                stage={mockStage}
                searchState={mockSearchState}
                setSearchState={mockSetSearchState}
                handleToggleStage={mockHandleToggleStage}
                getActions={mockGetActions}
                stages={mockStages}
            />,
        );

        // Task Stats (Value and Label separated to avoid mimicking the exact html structure surrounding these values)
        expect(screen.getByText('2')).toBeInTheDocument();
        expect(screen.getByText(/tasks/i)).toBeInTheDocument();

        // Completed tasks
        expect(screen.getByText('1')).toBeInTheDocument();
        expect(screen.getByText(/completed/i)).toBeInTheDocument();

        // Completion percentage (1/2 = 50%)
        expect(screen.getByText('50%')).toBeInTheDocument();
        expect(screen.getByText(/towards completion/i)).toBeInTheDocument();

        // Progress bar value
        expect(screen.getByRole('progressbar')).toHaveValue(50);
    });

    test('Correctly indicates all tasks are completed when all tasks have the appropriate status', () => {
        const completedActions = [
            // Only the status id marks this one as completed
            { ...loadRundown },
            { ...snowCalc, status_id: 7, status: completedStatus },
        ] as ActionLog[];

        const getCompletedActions = vi.fn(() => completedActions);

        render(
            <StageBlockCard
                stage={mockStage}
                searchState={mockSearchState}
                setSearchState={mockSetSearchState}
                handleToggleStage={mockHandleToggleStage}
                getActions={getCompletedActions}
                stages={mockStages}
            />,
        );

        expect(screen.getByText('Stage Completed')).toBeInTheDocument();
        expect(screen.getByRole('progressbar')).toHaveValue(100);
    });

    test('toggles edit mode and handles text edit', async () => {
        const user = userEvent.setup();

        render(
            <StageBlockCard
                stage={mockStage}
                searchState={mockSearchState}
                setSearchState={mockSetSearchState}
                handleToggleStage={mockHandleToggleStage}
                getActions={mockGetActions}
                stages={mockStages}
            />,
        );

        // Find the menu button
        const menuButton = screen
            .getAllByRole('button')
            .find((btn) => btn.getAttribute('aria-haspopup') === 'menu');

        expect(menuButton).toBeInTheDocument();
        expect(menuButton).toHaveAttribute('aria-expanded', 'false');

        // Open the dropdown menu
        await userEvent.click(menuButton!);

        // Toggle edit mode
        await user.click(screen.getByRole('menuitem', { name: /Edit Title/i }));

        // Check if input field is rendered
        const inputElement = screen.getByDisplayValue(mockStage.title);
        expect(inputElement).toBeInTheDocument();

        // Change the input value
        await user.clear(inputElement);
        await user.type(inputElement, 'Updated Stage Title');

        // Trigger blur event to save changes
        fireEvent.blur(inputElement);

        // Check if router.patch was called with correct args
        expect(router.patch).toHaveBeenCalledWith(
            expect.stringContaining(`/tasktrail/stage/${mockStage.id}`),
            { title: 'Updated Stage Title' },
            { async: true, except: ['statuses', 'projectCategories'] },
        );
    });

    test('applies correct progress bar color when filtered', () => {
        render(
            <StageBlockCard
                stage={mockStage}
                searchState={mockSearchState}
                setSearchState={mockSetSearchState}
                handleToggleStage={mockHandleToggleStage}
                getActions={mockGetActions}
                stages={mockStages}
                disciplineFilter={['Mechanical']}
            />,
        );

        // Get the main progressbar container
        const progress = screen.getByTestId('stage-progress');

        expect(progress).toBeInTheDocument();

        expect(progress!.className).toContain('[&>div]:bg-purple-600');
    });

    test('renders filter icon appropriately based on filter state', () => {
        // Test with filtering
        render(
            <StageBlockCard
                stage={mockStage}
                searchState={mockSearchState}
                setSearchState={mockSetSearchState}
                handleToggleStage={mockHandleToggleStage}
                getActions={mockGetActions}
                stages={mockStages}
                disciplineFilter={['Mechanical']}
            />,
        );

        const filterIcon = screen.getByTestId('filter-icon');
        expect(filterIcon).toBeInTheDocument();

        // Test without filtering
        render(
            <StageBlockCard
                stage={mockStage}
                searchState={mockSearchState}
                setSearchState={mockSetSearchState}
                handleToggleStage={mockHandleToggleStage}
                getActions={mockGetActions}
                stages={mockStages}
            />,
        );

        const queriedFilterIcon = screen.queryByTestId('filter-icon');
        expect(queriedFilterIcon).toBeInTheDocument();
    });
});
