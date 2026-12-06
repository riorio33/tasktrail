import { render } from '@/lib/testUtils';
import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import Users from './Users';

describe('Users page', () => {
    it('renders and sets the correct page title', async () => {
        await render(<Users />);
        expect(document.title).toBe('Users');
    });
});
