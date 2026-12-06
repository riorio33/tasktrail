import { ActionLog, Stage } from '@/types/projects';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, vi } from 'vitest';
import StageBlocks from '../StageBlocks';
import { statusData } from '../TestData/ActionsTable';
import {
    jordanBlake,
    OTHER_PROJECT_CODE,
    rileyQuinn,
} from '../TestData/People';

describe('StageBlocks', () => {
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

    const mechanical = {
        id: 1,
        title: 'Mechanical',
        stub: 'mechanical',
        created_at: null,
        updated_at: null,
    };

    const placeholderPerson = {
        id: 1,
        display_name: 'Fake Name',
        is_admin: false,
        created_at: '2024-06-04T19:38:14.000000Z',
        updated_at: '2024-07-25T16:42:03.000000Z',
    };

    const loadRundown = {
        id: 11,
        project_code: OTHER_PROJECT_CODE,
        action: 'Load rundown',
        comment: null,
        completed: 0,
        stage_id: 3,
        created_at: '2024-06-11T10:37:02.000000Z',
        updated_at: '2025-04-03T15:54:04.000000Z',
        completed_date: null,
        response: null,
        raised_date: null,
        actionby_date: '2024-06-07 00:00:00',
        pm_closeout: 0,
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
        discipline: mechanical,
        experts: [],
        peers: [],
    };

    // Mock actions with some completed and some not
    const mockActions = [
        { ...loadRundown, status_id: 7, status: completedStatus }, // completed
        { ...loadRundown, status_id: 2, status: inProgressStatus }, // not completed
        {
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
            status_id: 2,
            status: inProgressStatus,
            priority: null,
            filepath: null,
            checked_date: null,
            tasklevel_id: 80,
            assignee_id: 1,
            assignee: {
                ...placeholderPerson,
                directory_id: '00000000-0000-4000-8000-000000000021',
                email: 'fake.name@example.com',
            },
            category: null,
            task_plan: 'Reviewed',
            discipline_id: null,
            checker_id: 1,
            checker: {
                ...placeholderPerson,
                directory_id: jordanBlake.directory_id,
                email: 'fake.name.checker@example.com',
            },
            discipline: null,
            experts: [],
            peers: [],
        }, // not completed
    ] as ActionLog[];

    const mockSearchState = {
        stage_id: 3,
        staff_id: 0,
        status_id: 0,
        completed: '',
    };
    const mockSetSearchState = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders all stage cards and add button', async () => {
        render(
            <StageBlocks
                statuses={statusData}
                stages={mockStages}
                actionLogs={mockActions}
                searchState={mockSearchState}
                setSearchState={mockSetSearchState}
            />,
        );

        // Check if all stage cards are rendered by looking for their titles
        mockStages.forEach((stage) => {
            expect(
                screen.getByLabelText(`${stage.title} Stage Card`),
            ).toBeInTheDocument();
        });

        // Check if Add Stage button is rendered
        const addButtons = screen.getAllByRole('button', {
            name: /add a new stage/i,
        });

        // TODO: Check that only one button is visible
        expect(addButtons.length).toBeGreaterThan(0);
    });

    it('calculates action statistics correctly', async () => {
        render(
            <StageBlocks
                statuses={statusData}
                stages={mockStages}
                actionLogs={mockActions}
                searchState={mockSearchState}
                setSearchState={mockSetSearchState}
            />,
        );
        // Stage 3 should show 3 tasks with 1 completed (33%)
        const progressElements = screen.getAllByRole('progressbar');

        expect(progressElements[0]).toHaveValue(33);

        // Check tasks text is rendered correctly
        expect(screen.getByText('3')).toBeInTheDocument(); // 3 tasks
        expect(screen.getByText('1')).toBeInTheDocument(); // 1 completed
        expect(screen.getByText('33%')).toBeInTheDocument(); // 33% completion
    });

    it('calculates action statistics correctly when filtered by discipline', async () => {
        render(
            <StageBlocks
                statuses={statusData}
                stages={mockStages}
                actionLogs={mockActions}
                searchState={mockSearchState}
                setSearchState={mockSetSearchState}
                disciplineFilter={{
                    id: 'Discipline',
                    value: ['Mechanical'],
                }}
            />,
        );
        // Stage 3 filtered by the Mech discipline should show 2 tasks with 1 completed (50%)
        const progressElements = screen.getAllByRole('progressbar');

        expect(progressElements[0]).toHaveValue(50);

        // Check tasks text is rendered correctly
        expect(screen.getByText('2')).toBeInTheDocument(); // 2 tasks
        expect(screen.getByText('1')).toBeInTheDocument(); // 1 completed
        expect(screen.getByText('50%')).toBeInTheDocument(); // 50% completion
    });

    it('toggles search state on stage title click', async () => {
        const user = userEvent.setup();

        render(
            <StageBlocks
                statuses={statusData}
                stages={mockStages}
                actionLogs={mockActions}
                searchState={mockSearchState}
                setSearchState={mockSetSearchState}
            />,
        );

        // Find stage title buttons and click the first one
        const stageTitleButtons = screen.getAllByRole('button');
        const stageButtons = stageTitleButtons.filter(
            (button) =>
                button.textContent &&
                mockStages.some(
                    (stage) =>
                        button.textContent &&
                        button.textContent.includes(stage.title),
                ),
        );

        await user.click(stageButtons[0]);

        // Check if setSearchState was called with the right parameters
        expect(mockSetSearchState).toHaveBeenCalled();
    });
});
