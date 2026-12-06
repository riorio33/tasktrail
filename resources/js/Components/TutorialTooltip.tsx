import React from 'react';
import { TooltipRenderProps } from 'react-joyride';
import { Card, CardContent } from '@/Components/ui/card';
import { Button } from '@/Components/ui/button';

interface CustomTooltipProps extends TooltipRenderProps {
  handleSkipTutorial: (dontShowAgain: boolean) => void;
}

const TutorialTooltip: React.FC<CustomTooltipProps> = ({
  backProps,
  continuous,
  index,
  isLastStep,
  primaryProps,
  skipProps,
  step,
  tooltipProps,
  handleSkipTutorial,
}) => {

  return (
    <Card
      {...tooltipProps}
      className="max-w-[420px] min-w-[300px] overflow-hidden shadow-lg border-0 bg-white"
      data-testid="joyride-tooltip"
    >
      {/* Main content */}
      <CardContent className="p-4 flex items-center flex-col">
        {step.title && (
          <h3 className="text-lg font-semibold text-amber-700 mb-4">
            {step.title}
          </h3>
        )}
        {step.content && (
          <div className="text-gray-700 text-sm leading-relaxed">
            {step.content}
          </div>
        )}
      </CardContent>

      {/* Footer/Button area */}
      <div className="bg-amber-50 px-4 py-3 border-t border-amber-100">
        <div className="flex items-center justify-between">
          {/* Left side - Skip buttons */}
          <div className="flex space-x-0.5">
            {!isLastStep && (
              <>
                <Button
                  {...skipProps}
                  variant="ghost"
                  size="sm"
                  className="text-gray-600 hover:text-gray-800 hover:bg-gray-100"
                >
                  Skip
                </Button>
                <Button
                  onClick={() => handleSkipTutorial(true)}
                  variant="ghost"
                  size="sm"
                  className="text-red-600 hover:text-red-800 hover:bg-red-50"
                >
                  Don't show again
                </Button>
              </>
            )}

          </div>

          {/* Right side - Navigation buttons */}
          <div className="flex items-center space-x-2">
            {index > 0 && (
              <Button
                {...backProps}
                variant="outline"
                size="sm"
                className="border-gray-300 text-gray-600 hover:bg-gray-50"
              >
                Back
              </Button>
            )}
            {!step.hideCloseButton && (
              <Button
                {...primaryProps}
                size="sm"
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
              >
                {continuous && !isLastStep ? 'Next' : 'Close'}
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}

export default TutorialTooltip;