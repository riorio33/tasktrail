import * as matchers from '@testing-library/jest-dom/matchers';
import ResizeObserver from 'resize-observer-polyfill';
import { expect, vi } from 'vitest';
import { route } from 'ziggy-js';
import { data, statusData } from './Components/Tracker/TestData/ActionsTable';
import { disciplines } from './Pages/TestData/Tracker';
// Generated from the route list with `php artisan ziggy:generate`; only tests use it.
import { Ziggy } from './ziggy';

// @ts-expect-error Ziggy reads its route list from a global.
globalThis.Ziggy = Ziggy;
window.route = route;

// Nothing in a test may reach the network; tests that need a response mock fetch themselves.
vi.stubGlobal(
    'fetch',
    vi.fn(() =>
        Promise.reject(new Error('Network access is disabled in tests')),
    ),
);

Object.defineProperty(window, 'matchMedia', {
    writable: true,
    enumerable: true,
    value: vi.fn((query) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: vi.fn(), // deprecated
        removeListener: vi.fn(), // deprecated
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
    })),
});

Object.defineProperty(window, 'scrollTo', {
    writable: true,
    enumerable: true,
    value: vi.fn(),
});

expect.extend(matchers);

export const mockUsePageReturnValue = {
    props: {
        auth: {
            user: { is_admin: false, tutorial_disabled: false, id: 1 },
        },
        projectCode: '31003',
        project: data,
        projects: [
            { project_code: '12345', project_name: 'Project A' },
            { project_code: '23456', project_name: 'Project B' },
        ],
        disciplines: disciplines,
        errors: {},
        statuses: statusData,
    },
};

export const mockUsePage = vi.fn(() => mockUsePageReturnValue);

export const mockActiveFeatureFlags = ['tutorial'];

export const mockGetActiveFeatureFlags = vi.fn(() => mockActiveFeatureFlags);

export const windowOpenSpy = vi
    .spyOn(window, 'open')
    .mockImplementation(() => null);

vi.mock('@inertiajs/react', async (importOriginal) => {
    const original = (await importOriginal()) as any;
    return {
        ...original,
        usePage: mockUsePage,
        router: {
            on: vi.fn(),
            visit: vi.fn(),
            get: vi.fn(),
            post: vi.fn(),
            put: vi.fn(),
            patch: vi.fn(),
            delete: vi.fn(),
        },
        Deferred: ({ children }: any) => <>{children}</>,
        Head: ({ title }: { title: string }) => {
            document.title = title;
            return null;
        },
        Link: ({ children, href, ...props }: any) => (
            <a href={href} {...props}>
                {children}
            </a>
        ),
    };
});

vi.mock('@/utils/mutateTable', () => ({
    mutate: vi.fn(),
    mutateBulk: vi.fn(),
}));

vi.mock('@/lib/utils', async (importOriginal) => {
    const original = (await importOriginal()) as any;
    return {
        ...original,
        getActiveFeatureFlags: mockGetActiveFeatureFlags,
    };
});

beforeAll(() => {
    global.ResizeObserver = ResizeObserver;
    window.HTMLElement.prototype.scrollIntoView = vi.fn();
    windowOpenSpy.mockClear();
});

afterEach(() => {
    document.title = ''; // Reset the document title
});
