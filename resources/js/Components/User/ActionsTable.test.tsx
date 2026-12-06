import { render, screen, fireEvent, within } from '@testing-library/react';
import ActionsTable, { statusProgression } from './ActionsTable';
import { data, statusData } from '../Tracker/TestData/ActionsTable';
import '@testing-library/jest-dom';

const actionLogs = data.action_logs;

// Helper to account for null dates being rendered as "N/A"
const isDateNull = (date: string | null) => {
  if (date === null) return true;
  const parsedDate = new Date(date);
  return isNaN(parsedDate.getTime());
}

describe('User Profile ActionsTable', () => {
  it('renders the table with action logs', async () => {
    render(<ActionsTable actionLogs={actionLogs} otherPartyType="assignee" />);

    // Check headers are rendered
    expect(screen.getByText('Task')).toBeInTheDocument();
    expect(screen.getByText('Due Date')).toBeInTheDocument();
    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Assignee')).toBeInTheDocument();

    const rows = await screen.findAllByRole('row');
    // Expect at least one data row (on top of header row)
    expect(rows.length).toBeGreaterThan(1);
  });

  it('shows reviewer when otherPartyType is checker', () => {
    render(<ActionsTable actionLogs={actionLogs} otherPartyType="checker" />);
    expect(screen.getByText('Reviewer')).toBeInTheDocument();
  });

  it('colors past due dates red', () => {
    const pastDueActionLog = [
      {
        ...actionLogs[0],
        actionby_date: '2024-01-01 00:00:00' // Set due date to a past date
      }
    ];

    render(<ActionsTable actionLogs={pastDueActionLog} otherPartyType="assignee" />);

    const dueDateCells = screen.getAllByRole('cell', { name: /due date:/i });

    expect(dueDateCells[0]).toHaveClass('text-red-500');
  });

  // Date sorting tests
  describe('Due Date sorting', () => {
    it('sorts by due date in ascending order when clicked once', () => {
      render(<ActionsTable actionLogs={actionLogs} otherPartyType="assignee" />);

      const sortButton = screen.getByLabelText('Sort by due date');
      fireEvent.click(sortButton);

      // Get all table rows (excluding header)
      const tableRows = screen.getAllByRole('row').slice(1);

      let previousDate: null | number = null;

      tableRows.forEach(row => {
        const dateCell = within(row).getByRole('cell', { name: /Due date: /i });
        const dateText = dateCell?.textContent || '';
        const currentDate = !isDateNull(dateText) ? new Date(dateText).getTime() : Number.MAX_SAFE_INTEGER;

        if (previousDate !== null) {
          // In ascending order, each date should be >= previous (nulls at end)
          expect(currentDate).toBeGreaterThanOrEqual(previousDate);
        }

        // Skip updating previousDate if current row has no date
        if (!isDateNull(dateText)) {
          previousDate = currentDate;
        }
      });
    });

    it('sorts by due date in descending order when clicked twice', () => {
      render(<ActionsTable actionLogs={actionLogs} otherPartyType="assignee" />);

      const sortButton = screen.getByLabelText('Sort by due date');
      // Clicks button twice to sort in descending order
      fireEvent.click(sortButton);
      fireEvent.click(sortButton);

      // Get all table rows (excluding header)
      const tableRows = screen.getAllByRole('row').slice(1);

      let previousDate: null | number = null;

      tableRows.forEach(row => {
        const dateCell = within(row).getByRole('cell', { name: /due date:/i });
        const dateText = dateCell?.textContent || '';
        const currentDate = !isDateNull(dateText) ? new Date(dateText).getTime() : 0; // Nulls come first in descending

        if (previousDate !== null) {
          // In descending order, each date should be <= previous (nulls at start)
          expect(currentDate).toBeLessThanOrEqual(previousDate);
        }

        // Skip updating previousDate if current row has no date
        if (!isDateNull(dateText)) {
          previousDate = currentDate;
        }
      });
    });

    it('resets sorting when clicked three times', () => {
      render(<ActionsTable actionLogs={actionLogs} otherPartyType="assignee" />);

      const sortButton = screen.getByLabelText('Sort by due date');
      fireEvent.click(sortButton);
      fireEvent.click(sortButton);
      fireEvent.click(sortButton);

      // Get all rows (excluding header)
      const tableRows = screen.getAllByRole('row').slice(1);

      // The actions should be in the original order since sorting is reset
      // This is tested by checking the order of the action descriptions
      const originalActions = actionLogs.map(log => log.action);
      const currentActions = tableRows.map(row =>
        within(row).getByRole('cell', { name: /action:/i }).textContent
      );

      expect(currentActions).toEqual(originalActions);
    });
  });

  // Status sorting tests
  describe('Status sorting', () => {
    it('sorts by status according to statusProgression in ascending order', () => {
      // Ensure logs have different statuses
      const mixedStatusLogs = [...actionLogs];
      mixedStatusLogs[0].status = statusData[0]; // Not started
      mixedStatusLogs[1].status = statusData[1]; // In progress 
      mixedStatusLogs[2].status = statusData[3]; // Reviewed (assuming statusData[3] is "Reviewed")

      render(<ActionsTable actionLogs={mixedStatusLogs} otherPartyType="assignee" />);

      // Click for ascending sort
      const sortButton = screen.getByLabelText('Sort by status');
      fireEvent.click(sortButton);

      // Get all table rows (excluding header)
      const tableRows = screen.getAllByRole('row').slice(1);

      let previousStatusValue = -1; // Start with lowest possible value

      // For each row, extract the status and verify ordering is correct
      tableRows.forEach(row => {
        const statusCell = within(row).getByRole('cell', { name: /Status:/i });
        const statusText = statusCell?.textContent || '';
        const currentStatusValue = statusProgression[statusText] || statusProgression.fallback;

        // In ascending order, each new status should be >= the previous one
        expect(currentStatusValue).toBeGreaterThanOrEqual(previousStatusValue);

        // Update the previous status value for the next iteration
        previousStatusValue = currentStatusValue;
      });
    });

    it('sorts by status according to statusProgression in descending order', () => {
      // Ensure logs have different statuses
      const mixedStatusLogs = [...actionLogs];
      mixedStatusLogs[0].status = statusData[0]; // Not started
      mixedStatusLogs[1].status = statusData[1]; // In progress
      mixedStatusLogs[2].status = statusData[3]; // Reviewed

      render(<ActionsTable actionLogs={mixedStatusLogs} otherPartyType="assignee" />);

      // Click twice for descending sort
      const sortButton = screen.getByLabelText('Sort by status');
      fireEvent.click(sortButton);
      fireEvent.click(sortButton);

      // Get all table rows (excluding header)
      const tableRows = screen.getAllByRole('row').slice(1);

      let previousStatusValue = 1000; // Start highest possible value

      // For each row, extract the status and verify ordering is correct
      tableRows.forEach(row => {
        const statusCell = within(row).getByRole('cell', { name: /Status:/i });
        const statusText = statusCell?.textContent || '';
        const currentStatusValue = statusProgression[statusText] || statusProgression.fallback;

        // In descending order, each new status should be <= the previous one
        expect(currentStatusValue).toBeLessThanOrEqual(previousStatusValue);

        // Update the previous status value for the next iteration
        previousStatusValue = currentStatusValue;
      });
    });
  });
});