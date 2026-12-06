import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import FAQs from './FAQs';

describe('FAQs Page', () => {
    it('renders the FAQs', () => {
        render(<FAQs />);
        expect(
            screen.getByText('Frequently Asked Questions'),
        ).toBeInTheDocument();
        expect(screen.getByText('What is Tasktrail?')).toBeInTheDocument();
    });

    it('expands FAQs to be readable', async () => {
        const user = userEvent.setup();

        render(<FAQs />);

        await user.click(screen.getByText('What is Tasktrail?'));
        expect(
            screen.getByText(
                'Tasktrail tracks the quality control of project work task by task. It helps a team to:',
            ),
        ).toBeInTheDocument();
    });
});
