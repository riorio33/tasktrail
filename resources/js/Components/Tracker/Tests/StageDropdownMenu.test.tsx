import { render, screen, waitFor } from '@/lib/testUtils';
import { Stage } from '@/types/projects';
import { router } from '@inertiajs/react';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, vi } from 'vitest';
import StageDropdownMenu from '../StageDropdownMenu';

describe('StageDropdownMenu', () => {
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

    const mockSetEditMode = vi.fn();

    beforeEach(() => {
        vi.clearAllMocks();
    });

    it('renders dropdown menu trigger button', () => {
        render(
            <StageDropdownMenu
                stage={mockStage}
                stages={mockStages}
                setEditMode={mockSetEditMode}
                editMode={false}
                canDelete={true}
            />,
        );

        // Find the button that contains the EllipsisVertical icon
        const openMenuButton = screen
            .getAllByRole('button')
            .find((btn) => btn.getAttribute('aria-haspopup') === 'menu');
        expect(openMenuButton).toBeInTheDocument();
    });

    it('opens dropdown menu when trigger is clicked', async () => {
        const user = userEvent.setup();

        render(
            <StageDropdownMenu
                stage={mockStage}
                stages={mockStages}
                setEditMode={mockSetEditMode}
                editMode={false}
                canDelete={true}
            />,
        );

        // Click the trigger button
        const openMenuButton = screen
            .getAllByRole('button')
            .find((btn) => btn.getAttribute('aria-haspopup') === 'menu');
        await user.click(openMenuButton!);

        // Check if menu items are rendered after clicking
        // We should be able to find the menu items like "Edit Title"
        await waitFor(() => {
            expect(screen.getByText(/Edit Title/i)).toBeInTheDocument();
        });
    });

    it('shows Edit, Lock Stage, and Delete Stage options when unlocked', async () => {
        const user = userEvent.setup();

        render(
            <StageDropdownMenu
                stage={{ ...mockStage, locked: 0 }}
                stages={mockStages}
                setEditMode={mockSetEditMode}
                editMode={false}
                canDelete={true}
            />,
        );

        // open the menu
        const openMenuButton = screen
            .getAllByRole('button')
            .find((btn) => btn.getAttribute('aria-haspopup') === 'menu')!;
        await user.click(openMenuButton);

        // verify options
        await waitFor(() => {
            expect(screen.getByText(/Edit Title/i)).toBeInTheDocument();
            expect(screen.getByText(/Lock Stage/i)).toBeInTheDocument();
            expect(screen.getByText(/Delete Stage/i)).toBeInTheDocument();
        });
    });

    it('shows Unlock Stage (instead of Lock) when locked', async () => {
        const user = userEvent.setup();

        render(
            <StageDropdownMenu
                stage={{ ...mockStage, locked: 1 }}
                stages={mockStages}
                setEditMode={mockSetEditMode}
                editMode={false}
                canDelete={true}
            />,
        );

        // open the menu
        const openMenuButton = screen
            .getAllByRole('button')
            .find((btn) => btn.getAttribute('aria-haspopup') === 'menu')!;
        await user.click(openMenuButton);

        // verify locked option
        await waitFor(() => {
            expect(screen.getByText(/Unlock Stage/i)).toBeInTheDocument();
            // still check for Edit and Delete options
            expect(screen.getByText(/Edit Title/i)).toBeInTheDocument();
            expect(screen.getByText(/Delete Stage/i)).toBeInTheDocument();
        });
    });

    it('conditionally renders delete option based on canDelete', async () => {
        const user = userEvent.setup();

        render(
            <StageDropdownMenu
                stage={mockStage}
                stages={mockStages}
                setEditMode={mockSetEditMode}
                editMode={false}
                canDelete={false}
            />,
        );

        // Open the dropdown
        const openMenuButton = screen
            .getAllByRole('button')
            .find((btn) => btn.getAttribute('aria-haspopup') === 'menu');
        await user.click(openMenuButton!);

        // Check that Edit and Lock/Unlock options exist but Delete does not
        await waitFor(() => {
            expect(screen.queryByText(/Delete Stage/i)).not.toBeInTheDocument();
        });
    });

    it('clicking edit option toggles edit mode', async () => {
        const user = userEvent.setup();

        render(
            <StageDropdownMenu
                stage={mockStage}
                stages={mockStages}
                setEditMode={mockSetEditMode}
                editMode={false}
                canDelete={true}
            />,
        );

        // Open the dropdown
        const openMenuButton = screen
            .getAllByRole('button')
            .find((btn) => btn.getAttribute('aria-haspopup') === 'menu');
        await user.click(openMenuButton!);

        // Click the Edit Title option
        const editOption = await screen.findByText(/Edit Title/i);
        await user.click(editOption);

        // Check if setEditMode was called with the correct argument
        expect(mockSetEditMode).toHaveBeenCalledWith(true);
    });

    it('clicking lock option opens modal with correct configuration', async () => {
        const user = userEvent.setup();

        render(
            <StageDropdownMenu
                stage={{ ...mockStage, locked: 0 }}
                stages={mockStages}
                setEditMode={mockSetEditMode}
                editMode={false}
                canDelete={true}
            />,
        );

        // Open the dropdown
        const openMenuButton = screen
            .getAllByRole('button')
            .find((btn) => btn.getAttribute('aria-haspopup') === 'menu');
        await user.click(openMenuButton!);

        // Click the Lock Stage option
        const lockOption = await screen.findByText(/Lock Stage/i);
        await user.click(lockOption);

        // Check if modal was opened with correct title and content
        await waitFor(() => {
            const modalDialog = screen.getByRole('alertdialog');
            expect(modalDialog).toBeInTheDocument();

            const modalTitle = screen.getByRole('heading', {
                name: 'Lock Stage',
            });
            expect(modalTitle).toBeInTheDocument();

            // Verify the stage title is mentioned in the modal text
            expect(
                screen.getByText(new RegExp(mockStage.title)),
            ).toBeInTheDocument();
        });
    });

    it('clicking unlock option opens modal with correct configuration', async () => {
        const user = userEvent.setup();

        render(
            <StageDropdownMenu
                stage={{ ...mockStage, locked: 1 }}
                stages={mockStages}
                setEditMode={mockSetEditMode}
                editMode={false}
                canDelete={true}
            />,
        );

        // Open the dropdown
        const openMenuButton = screen
            .getAllByRole('button')
            .find((btn) => btn.getAttribute('aria-haspopup') === 'menu');
        await user.click(openMenuButton!);

        // Click the Unlock Stage option
        const unlockOption = await screen.findByText(/Unlock Stage/i);
        await user.click(unlockOption);

        // Check if modal was opened with correct title and content
        await waitFor(() => {
            const modalDialog = screen.getByRole('alertdialog');
            expect(modalDialog).toBeInTheDocument();

            const modalTitle = screen.getByRole('heading', {
                name: 'Unlock Stage',
            });
            expect(modalTitle).toBeInTheDocument();
        });
    });

    it('clicking delete option opens modal with correct configuration', async () => {
        const user = userEvent.setup();

        render(
            <StageDropdownMenu
                stage={mockStage}
                stages={mockStages}
                setEditMode={mockSetEditMode}
                editMode={false}
                canDelete={true}
            />,
        );

        // Open the dropdown
        const openMenuButton = screen
            .getAllByRole('button')
            .find((btn) => btn.getAttribute('aria-haspopup') === 'menu');
        await user.click(openMenuButton!);

        // Click the Delete Stage option
        const deleteOption = await screen.findByText(/Delete Stage/i);
        await user.click(deleteOption);

        // Check if modal was opened with correct title and content
        await waitFor(() => {
            const modalDialog = screen.getByRole('alertdialog');
            expect(modalDialog).toBeInTheDocument();

            const modalTitle = screen.getByRole('heading', {
                name: 'Delete Stage',
            });
            expect(modalTitle).toBeInTheDocument();

            expect(
                screen.getByText(
                    'Are you sure you want to permanently delete this stage?',
                ),
            ).toBeInTheDocument();
        });
    });

    it('confirming unlock action calls router with correct parameters', async () => {
        const user = userEvent.setup();

        render(
            <StageDropdownMenu
                stage={{ ...mockStage, locked: 0 }}
                stages={mockStages}
                setEditMode={mockSetEditMode}
                editMode={false}
                canDelete={true}
            />,
        );

        // Open the dropdown
        const openMenuButton = screen
            .getAllByRole('button')
            .find((btn) => btn.getAttribute('aria-haspopup') === 'menu');
        await user.click(openMenuButton!);

        // Click the Lock Stage option
        const lockOption = await screen.findByText(/Lock Stage/i);
        await user.click(lockOption);

        // Click the confirm button in the modal
        const confirmButton = screen.getByText('OK, go ahead!');
        await user.click(confirmButton);

        // Check if router.patch was called with correct parameters
        expect(router.patch).toHaveBeenCalledWith(
            expect.stringContaining(`/tasktrail/stage/lock/${mockStage.id}`),
            { lockStage: '0' },
            { except: ['statuses'] },
        );
    });

    it('confirming delete action calls router with correct parameters', async () => {
        const user = userEvent.setup();

        render(
            <StageDropdownMenu
                stage={mockStage}
                stages={mockStages}
                setEditMode={mockSetEditMode}
                editMode={false}
                canDelete={true}
            />,
        );

        // Open the dropdown
        const openMenuButton = screen
            .getAllByRole('button')
            .find((btn) => btn.getAttribute('aria-haspopup') === 'menu');
        await user.click(openMenuButton!);

        // Click the Delete Stage option
        const deleteOption = await screen.findByText(/Delete Stage/i);
        await user.click(deleteOption);

        // Click the confirm button in the modal
        const confirmButton = screen.getByText('OK, go ahead!');
        await user.click(confirmButton);

        // Check if router.delete was called with correct parameters
        expect(router.delete).toHaveBeenCalledWith(
            expect.stringContaining(`/tasktrail/stage/${mockStage.id}`),
            {
                preserveScroll: true,
                except: ['statuses', 'projectCategories'],
            },
        );
    });
});
