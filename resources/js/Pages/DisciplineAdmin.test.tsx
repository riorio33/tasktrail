import { render, screen } from '@/lib/testUtils';
import { Discipline, TagScheme } from '@/types/projects';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import DisciplineAdmin from './DisciplineAdmin';

const discipline: Discipline = {
    id: 2,
    title: 'Structural',
    stub: 'structural',
};

const scheme = (version: number): TagScheme => ({
    id: version,
    discipline_id: discipline.id,
    version,
    tags: [],
    created_at: '2025-01-01T00:00:00.000000Z',
    updated_at: '2025-01-01T00:00:00.000000Z',
});

describe('Discipline admin page', () => {
    // Relative links break here because the page itself sits several levels deep.
    it('links to the tag scheme editor and to earlier versions by full path', async () => {
        render(
            <DisciplineAdmin
                admins={[]}
                discipline={discipline}
                tagSchemes={[scheme(2), scheme(1)]}
                tagScheme={scheme(2)}
            />,
        );

        expect(screen.getByRole('link', { name: 'Update' })).toHaveAttribute(
            'href',
            expect.stringMatching(
                /\/tasktrail\/admin\/discipline\/structural\/task-tag-scheme\?base=2$/,
            ),
        );

        await userEvent.click(screen.getByRole('button'));

        expect(screen.getByRole('link', { name: 'v1' })).toHaveAttribute(
            'href',
            expect.stringMatching(
                /\/tasktrail\/admin\/discipline\/structural\?v=1$/,
            ),
        );
    });

    it('links to the editor without a base version when the discipline has no scheme yet', () => {
        render(
            <DisciplineAdmin
                admins={[]}
                discipline={discipline}
                tagSchemes={[]}
                tagScheme={null}
            />,
        );

        expect(screen.getByRole('link', { name: 'Create' })).toHaveAttribute(
            'href',
            expect.stringMatching(
                /\/tasktrail\/admin\/discipline\/structural\/task-tag-scheme$/,
            ),
        );
    });
});
