import { fireEvent, render, screen, waitFor, within } from '@/lib/testUtils';
import '@testing-library/jest-dom';
import { describe, it } from 'vitest';

import { data } from '../Components/Tracker/TestData/ActionsTable';
import { router } from '@inertiajs/react';
import Dashboard from './Dashboard';

describe('Dashboard on main page', () => {
    it('renders the dashboard page', async () => {
        const projects = [data];
        render(
            <Dashboard
                projects={projects}
                statuses={[]}
                directoryProjects={[]}
                favorites={[]}
            />,
        );
        expect(document.title).toBe('Projects');
        await screen.findAllByRole('row');
    });

    it('favorite button works and adds a new favorites table', async () => {
        const projects = [data];
        const utils = render(
            <Dashboard
                projects={projects}
                statuses={[]}
                directoryProjects={[]}
                favorites={[]}
            />,
        );

        const initialTables = screen.getAllByRole('table');
        expect(initialTables.length).toBe(1);

        fireEvent.click(screen.getByTestId('favorite-button'));

        (expect(router.post).toHaveBeenCalledWith(
            route(`tasktrail.projects.favorite.store`, {
                project: '31001',
            }),
            {},
            expect.objectContaining({ preserveScroll: true }),
        ),
            utils.rerender(
                <Dashboard
                    projects={projects}
                    statuses={[]}
                    directoryProjects={[]}
                    favorites={[projects[0]]}
                />,
            ));

        await waitFor(() => {
            expect(screen.getByText(/Favourite Projects/i)).toBeInTheDocument();
        });

        const updatedTables = screen.getAllByRole('table');
        expect(updatedTables.length).toBe(2);

        const favoriteTable = screen.getByTestId('favorite-table');
        const rows = within(favoriteTable).getAllByRole('row');
        expect(rows.length).toBeGreaterThan(1); // includes header + project row
    });
});
