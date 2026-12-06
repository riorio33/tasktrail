import '@testing-library/jest-dom';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Accordion } from '@/Components/ui/accordion';
import FAQ, { FAQProps } from './FAQ';

const renderFAQ = (props: FAQProps) => {
    return render(
        <Accordion type="single" collapsible>
            <FAQ {...props} />
        </Accordion>,
    );
};

describe('FAQ Component', () => {
    const defaultProps = {
        value: 'test-faq',
        question: 'What is a FAQ?',
        answer: 'A Frequently Asked Question.',
    };

    it('renders the question text correctly', () => {
        renderFAQ(defaultProps);
        expect(screen.getByText(defaultProps.question)).toBeInTheDocument();
    });

    it('does not render the answer initially', () => {
        renderFAQ(defaultProps);

        const answerDiv = screen.queryByText(defaultProps.answer);
        expect(answerDiv).not.toBeInTheDocument();
    });

    it('expands to show the answer when clicked', async () => {
        renderFAQ(defaultProps);
        const user = userEvent.setup();

        const trigger = screen.getByText(defaultProps.question);
        await user.click(trigger);

        const answerDiv = screen.getByText(defaultProps.answer);
        const accordionContent = answerDiv.closest('[data-state]');
        expect(accordionContent).toHaveAttribute('data-state', 'open');
    });

    it('collapses when clicked while expanded', async () => {
        renderFAQ(defaultProps);
        const user = userEvent.setup();

        const trigger = screen.getByText(defaultProps.question);
        //open
        await user.click(trigger);
        //close
        await user.click(trigger);

        const answerDiv = screen.queryByText(defaultProps.answer);
        expect(answerDiv).not.toBeInTheDocument();
    });

    it('renders ReactNode content in the answer', async () => {
        const complexProps = {
            value: 'complex-faq',
            question: 'Can the answer contain JSX?',
            answer: (
                <div data-testid="jsx-content">The answer can contain JSX</div>
            ),
        };
        const user = userEvent.setup();

        renderFAQ(complexProps);

        const trigger = screen.getByText(complexProps.question);
        await user.click(trigger);

        expect(screen.getByTestId('jsx-content')).toBeInTheDocument();
        expect(
            screen.getByText('The answer can contain JSX'),
        ).toBeInTheDocument();
    });
});
