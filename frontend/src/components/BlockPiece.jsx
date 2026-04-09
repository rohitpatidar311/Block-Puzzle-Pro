import React, { memo, useMemo } from 'react';

function BlockPiece({ shape, slotIndex, isDisabled = false, onDragStart, onDragEnd }) {
  const { cols, rows, filledMap } = useMemo(() => {
    const maxX = Math.max(...shape.cells.map(([x]) => x));
    const maxY = Math.max(...shape.cells.map(([, y]) => y));
    const filled = new Set(shape.cells.map(([sx, sy]) => `${sx}-${sy}`));
    return { cols: maxX + 1, rows: maxY + 1, filledMap: filled };
  }, [shape.cells]);

  return (
    <div
      className={`piece-card ${isDisabled ? 'disabled' : ''}`}
      onMouseDown={(event) => {
        if (isDisabled || !onDragStart) {
          return;
        }
        event.preventDefault();
        const pieceGrid = event.currentTarget.querySelector('.piece-grid');
        const box = pieceGrid ? pieceGrid.getBoundingClientRect() : event.currentTarget.getBoundingClientRect();
        const localX = Math.max(0, event.clientX - box.left);
        const localY = Math.max(0, event.clientY - box.top);
        const pointerCol = Math.min(cols - 1, Math.max(0, Math.floor(localX / 28)));
        const pointerRow = Math.min(rows - 1, Math.max(0, Math.floor(localY / 28)));

        onDragStart({
          slotIndex,
          token: shape.token,
          pointerCol,
          pointerRow,
          clientX: event.clientX,
          clientY: event.clientY
        });
      }}
      onMouseUp={onDragEnd}
    >
      <div
        className="piece-grid"
        style={{
          gridTemplateColumns: `repeat(${cols}, 24px)`,
          gridTemplateRows: `repeat(${rows}, 24px)`
        }}
      >
        {Array.from({ length: rows * cols }).map((_, idx) => {
          const x = idx % cols;
          const y = Math.floor(idx / cols);
          const filled = filledMap.has(`${x}-${y}`);

          return (
            <div
              key={`${shape.token}-${idx}`}
              className={`piece-cell ${filled ? 'filled' : ''}`}
              style={{ backgroundColor: filled ? shape.color : 'transparent' }}
            />
          );
        })}
      </div>
    </div>
  );
}

export default memo(BlockPiece);
