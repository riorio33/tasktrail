import { ColumnResizeDirection } from '@tanstack/react-table';
import React from 'react';

type ResizeHandleProps = {
    resizeDirection: ColumnResizeDirection | undefined;
    resetSize: () => void;
    resizeHandler: (e: React.MouseEvent | React.TouchEvent) => void;
    isResizing: boolean;
};
const ResizeHandle = ({
    resizeDirection,
    resetSize,
    resizeHandler,
    isResizing,
}: ResizeHandleProps) => (
    <div
        onDoubleClick={resetSize}
        onMouseDown={resizeHandler}
        onTouchStart={resizeHandler}
        className={`resizer ${resizeDirection ?? 'ltr'} ${
            isResizing ? 'isResizing' : ''
        }`}
    />
);

export default ResizeHandle;
