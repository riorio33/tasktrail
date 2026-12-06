import { useEffect, useState } from 'react';
import Joyride, { STATUS } from 'react-joyride';
import React from 'react';
import { router, usePage } from '@inertiajs/react';
import TutorialTooltip from './TutorialTooltip';
import { getActiveFeatureFlags } from '@/lib/utils';
import { toast } from 'sonner';

interface TrackerTutorialProps {
  // No additional props needed
}

export default function TrackerTutorial({ }: TrackerTutorialProps) {
  const features = getActiveFeatureFlags();
  const tutorialEnabled = features.includes('tutorial');

  const [tourIsRunning, setTourIsRunning] = useState(false);

  const { id: userId, tutorial_disabled: tutorialDisabled } = usePage().props.auth.user;

  const startTour = () => {
    setTourIsRunning(true);
  };

  useEffect(() => {
    if (!tutorialDisabled && tutorialEnabled) {
      startTour();
    }
  }, [tutorialDisabled, tutorialEnabled]);

  const tutorialSteps = [
    {
      target: '[data-tour="project-tracker"]',
      title: 'Welcome to the Project Tracker',
      content: (<React.Fragment>
        <h5 style={{ marginTop: 0 }}>:)</h5>
      </React.Fragment>),
      placement: 'center' as const,
      disableBeacon: true,
    },
    {
      target: '[data-tour="open-task-levels"]',
      title: 'This targets the Task Levels button',
      content: 'Click here to open the Task Levels modal.',
    },
  ];

  const handleJoyrideCallback = (data: any) => {
    const { status } = data;

    if ([STATUS.FINISHED, STATUS.SKIPPED].includes(status)) {
      handleSkipTutorial(STATUS.FINISHED === status);
    }
  };

  const handleSkipTutorial = (dontShowAgain: boolean) => {
    if (dontShowAgain) {
      router.get(`/users/${userId}/toggleTutorial`, {}, {
        preserveState: true,
        preserveScroll: true,
        onError: (errors) => {
          const primaryError = Object.values(errors)[0];
          toast.error(`Failed to disable tutorial: ${primaryError}`);
        },
      });
    }
    setTourIsRunning(false);
  };

  // Only render if tutorial is enabled
  if (!tutorialEnabled) {
    return null;
  }

  return (
    <Joyride
      steps={tutorialSteps}
      run={tourIsRunning}
      callback={handleJoyrideCallback}
      disableOverlayClose={true}
      tooltipComponent={(props) => (
        <TutorialTooltip {...props} handleSkipTutorial={handleSkipTutorial} />
      )}
      continuous={true}
    />
  );
}
