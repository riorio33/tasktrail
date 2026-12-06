import '@testing-library/jest-dom';
import { describe, expect, it } from 'vitest';
import Tracker from './Tracker';
import { data, statusData, taskLevelData } from '../Components/Tracker/TestData/ActionsTable';
import { disciplines, user } from './TestData/Tracker';
import { render, screen } from '@/lib/testUtils';
import { mockActiveFeatureFlags, mockGetActiveFeatureFlags, mockUsePage, mockUsePageReturnValue } from '@/setupTests';

describe('Tracker Page', () => {
  it('renders tutorial when user has not disabled the tutorial', () => {
    render(<Tracker
      disciplines={disciplines}
      project={data}
      statuses={statusData}
      taskLevels={taskLevelData}
      auth={{ user }}
    />);

    // Using joyride-tooltip as a test ID to check if the tutorial is rendered
    expect(screen.queryByTestId('joyride-tooltip')).toBeInTheDocument();
  });

  it('does not render tutorial when user has the tutorial disabled', async () => {
    mockUsePage.mockReturnValue({
      ...mockUsePageReturnValue,
      props: {
        ...mockUsePageReturnValue.props,
        auth: {
          user: { ...user, tutorial_disabled: true },
        },
      },
    });

    render(<Tracker
      disciplines={disciplines}
      project={data}
      statuses={statusData}
      taskLevels={taskLevelData}
      auth={{ user: { ...user, tutorial_disabled: true } }}
    />);

    expect(screen.queryByTestId('joyride-tooltip')).not.toBeInTheDocument();
  });

  it('does not render tutorial when the tutorial feature flag is not present', async () => {
    const featureFlagsWithoutTutorial = mockActiveFeatureFlags.filter(flag => flag !== 'tutorial');
    mockGetActiveFeatureFlags.mockReturnValue(featureFlagsWithoutTutorial);

    render(<Tracker
      disciplines={disciplines}
      project={data}
      statuses={statusData}
      taskLevels={taskLevelData}
      auth={{ user: { ...user, tutorial_disabled: false } }}
    />);

    expect(screen.queryByTestId('joyride-tooltip')).not.toBeInTheDocument();
  });
});
