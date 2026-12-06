import { Button } from '@/Components/ui/button';
import { ActionLog } from '@/types/projects';
import { CellContext } from '@tanstack/react-table';
import { Dock } from 'lucide-react';
import React, { useState } from 'react';
import { TableCell } from '@/Components/ui/table';
import ActionCard from './ActionCard';

const ActionCardCell = ({
  actionLog,
  stageIsLocked
}: {
  actionLog: ActionLog;
  stageIsLocked: boolean;
}) => {
  const [cardOpen, setCardOpen] = useState(false);

  return (
    <TableCell className="flex justify-center items-center h-full">
      <Button
        variant="ghost"
        size="icon"
        className='w-4 h-4 p-3'
        onClick={() => setCardOpen(true)}
        title="View Task Details"
        aria-label="view task details"
        disabled={stageIsLocked}
      >
        <Dock onClick={() => setCardOpen(true)} />
      </Button>
      {cardOpen && (
        <ActionCard
          actionLog={actionLog}
          open={cardOpen}
          onOpenChange={setCardOpen}
        />
      )
      }
    </TableCell >
  );
};

export default React.memo(ActionCardCell);
