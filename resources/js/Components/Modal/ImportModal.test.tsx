import { render, screen, waitFor } from '@/lib/testUtils';
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ImportModal from './ImportModal';

describe('Import Modal', () => {
    it('renders the import button', () => {
        render(<ImportModal />);
        expect(
            screen.getByRole('button', { name: /import/i }),
        ).toBeInTheDocument();
    });

    it('opens the import modal when the import button is clicked', async () => {
        render(<ImportModal />);

        expect(
            screen.queryByRole('alertdialog', { name: /data import/i }),
        ).not.toBeInTheDocument();

        const user = userEvent.setup();
        user.click(screen.getByRole('button', { name: /import/i }));

        expect(
            await screen.findByRole('alertdialog', { name: /data import/i }),
        ).toBeInTheDocument();
    });

    it('displays an explanation of what will be imported', async () => {
        render(<ImportModal />);

        const user = userEvent.setup();
        user.click(screen.getByRole('button', { name: /import/i }));

        expect(
            await screen.findByText(
                /select a project and click "import" to copy all task levels and tasks into this project/i,
            ),
        ).toBeInTheDocument();
    });

    it('displays an input field to select a project', async () => {
        render(<ImportModal />);

        const user = userEvent.setup();
        user.click(screen.getByRole('button', { name: /import/i }));

        expect(
            await screen.findByRole('combobox', { name: /select project/i }),
        ).toBeInTheDocument();
    });

    it('allows the user to select a project', async () => {
        render(<ImportModal />);

        const user = userEvent.setup();
        user.click(screen.getByRole('button', { name: /import/i }));

        user.click(
            await screen.findByRole('combobox', { name: /select project/i }),
        );

        await screen.findByRole('listbox', { name: /suggestions/i });

        user.click(screen.getByRole('option', { name: /project a/i }));
        await waitFor(() =>
            expect(screen.queryByRole('listbox')).not.toBeInTheDocument(),
        );
        expect(screen.getByRole('combobox')).toHaveTextContent(/project a/i);
    });

    it('disables the import button until a project is selected', async () => {
        render(<ImportModal />);
        const user = userEvent.setup();

        await user.click(screen.getByRole('button', { name: /import/i }));

        const submitButton = screen.getAllByRole('button', {
            name: /import/i,
        })[0];
        expect(submitButton).toBeDisabled();

        await user.click(
            screen.getByRole('combobox', { name: /select project/i }),
        );
        await user.click(screen.getByRole('option', { name: /project a/i }));

        expect(submitButton).toBeEnabled();
    });

    it('allows the user to close without submitting', async () => {
        render(<ImportModal />);
        const user = userEvent.setup();

        await user.click(screen.getByRole('button', { name: /import/i }));

        await user.click(screen.getByRole('button', { name: /close/i }));

        await waitFor(() =>
            expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
        );

        const { router } = await import('@inertiajs/react');
        expect(router.post).not.toHaveBeenCalled();
    });
});
