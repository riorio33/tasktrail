import { render, screen } from '@/lib/testUtils';
import { Table } from '@tanstack/react-table';
import { userEvent } from '@testing-library/user-event';
import { beforeEach, describe, expect, Mock, test, vi } from 'vitest';
import TableConfigurationMenu from './TableConfigurationMenu';

describe('TableConfigurationMenu', () => {
    let mockTable: Table<any>;
    const defaultInitialState = {
        columnFilters: [],
    };

    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();

        mockTable = {
            getState: vi.fn(() => ({
                columnFilters: [{ id: 'test', value: [null, null] }],
                rowSelection: { row1: true },
            })),
            setState: vi.fn(),
            resetColumnFilters: vi.fn(),
            getColumn: vi.fn(() => ({
                columnDef: { meta: { filterVariant: 'date' } },
            })),
        } as unknown as Table<any>;
    });

    test('renders the dropdown menu', () => {
        render(
            <TableConfigurationMenu
                table={mockTable}
                defaultInitialState={defaultInitialState}
            />,
        );

        const button = screen.getByRole('button');
        expect(button).toBeInTheDocument();
    });

    test('saves configuration to localStorage', async () => {
        const user = userEvent.setup();
        render(
            <TableConfigurationMenu
                table={mockTable}
                defaultInitialState={defaultInitialState}
            />,
        );

        await user.click(screen.getByRole('button'));
        await user.click(screen.getByText('Save Configuration'));

        const savedData = localStorage.getItem('action-log-table-state');
        expect(savedData).not.toBeNull();
        const parsedData = JSON.parse(savedData!);
        expect(parsedData).toHaveProperty('default');
        expect(parsedData.default).toContain(
            '"columnFilters":[{"id":"test","value":[null,null]}]',
        );
        expect(
            await screen.findByText('Configuration saved'),
        ).toBeInTheDocument();
    });

    test('applies saved configuration from localStorage', async () => {
        const user = userEvent.setup();
        localStorage.setItem(
            'action-log-table-state',
            JSON.stringify({
                default: '{"columnFilters":[]}',
            }),
        );

        render(
            <TableConfigurationMenu
                table={mockTable}
                defaultInitialState={defaultInitialState}
            />,
        );

        await user.click(screen.getByRole('button'));
        await user.click(screen.getByText('Apply Saved Configuration'));

        expect(mockTable.setState).toHaveBeenCalled();
        expect(
            await screen.findByText('Configuration applied'),
        ).toBeInTheDocument();
    });

    test('resets to default configuration', async () => {
        const user = userEvent.setup();
        render(
            <TableConfigurationMenu
                table={mockTable}
                defaultInitialState={defaultInitialState}
            />,
        );

        await user.click(screen.getByRole('button'));
        await user.click(screen.getByText('Reset to Default'));

        expect(mockTable.setState).toHaveBeenCalled();
        const callback = (mockTable.setState as Mock).mock.calls[0][0];
        const currentState = mockTable.getState();
        const newState = callback(currentState);
        expect(newState).toEqual({
            ...currentState,
            ...defaultInitialState,
        });
    });

    test('clears filters', async () => {
        const user = userEvent.setup();
        render(
            <TableConfigurationMenu
                table={mockTable}
                defaultInitialState={defaultInitialState}
            />,
        );

        await user.click(screen.getByRole('button'));
        await user.click(screen.getByText('Clear Filters'));

        expect(mockTable.resetColumnFilters).toHaveBeenCalled();
    });
});
