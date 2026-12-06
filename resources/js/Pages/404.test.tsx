import { render } from '@/lib/testUtils';
import '@testing-library/jest-dom';
import { describe, it } from 'vitest';
import NotFoundPage from './404';

describe('404 page', () => {
    it('renders', async () => {
        await render(<NotFoundPage entity="page" />);
    });
});
