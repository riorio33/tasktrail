import { data } from '../../Components/Tracker/TestData/ActionsTable';
import { fireEvent, render, screen, waitFor } from '@/lib/testUtils';
import { router } from '@inertiajs/react';
import '@testing-library/jest-dom';
import { describe, it } from 'vitest';
import ProjectDetails from './ProjectDetails';

describe('Project Details', () => {
    it('favorite button works and updates star color', async () => {
        const { rerender } = render(
            <ProjectDetails project={data} isFavorite={false} />,
        );

        // helper to check star color
        const checkStar = (colour: string) => {
            const starIcon = screen.getByTestId('favorite-button');
            expect(starIcon).toBeInTheDocument();
            expect(starIcon).toHaveAttribute('fill', colour);
        };

        checkStar('white');

        fireEvent.click(screen.getByTestId('favorite-button'));

        await waitFor(() =>
            expect(router.post).toHaveBeenCalledWith(
                route('tasktrail.projects.favorite.store', {
                    project: data.project_code,
                }),
                {},
                expect.objectContaining({ preserveScroll: true }),
            ),
        );

        rerender(<ProjectDetails project={data} isFavorite={true} />);
        checkStar('#ed9965');
    });
});
