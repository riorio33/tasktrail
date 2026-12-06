import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ErrorText from './ErrorText';

describe('Error Text', () => {
    it('renders error message if supplied', () => {
        const message = 'an error message';
        render(<ErrorText message={message} />);
        expect(screen.getByText(message)).toBeInTheDocument();
    });
});
