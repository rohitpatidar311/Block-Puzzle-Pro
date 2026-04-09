import React, { memo, useMemo } from 'react';
import { GRID_SIZE } from '../utils/game';

function Grid({
  grid,
  boardRef,
  highlightCells = [],
  invalidCells = [],
  placedCells = [],
  clearingRows = [],
  clearingCols = []
}) {
  const highlightedSet = useMemo(
    () => new Set(highlightCells.map(([c, r]) => `${r}-${c}`)),
    [highlightCells]
  );
  const placedSet = useMemo(() => new Set(placedCells.map(([c, r]) => `${r}-${c}`)), [placedCells]);
  const invalidSet = useMemo(() => new Set(invalidCells.map(([c, r]) => `${r}-${c}`)), [invalidCells]);
  const clearingRowsSet = useMemo(() => new Set(clearingRows), [clearingRows]);
  const clearingColsSet = useMemo(() => new Set(clearingCols), [clearingCols]);

  return (
    <div className="grid-wrapper">
      <div className="grid-board" ref={boardRef}>
        {grid.map((row, rowIdx) =>
          row.map((cell, colIdx) => {
            const key = `${rowIdx}-${colIdx}`;
            const isHighlight = highlightedSet.has(key);
            const isInvalid = invalidSet.has(key);
            const isPlaced = placedSet.has(key);
            const isClearing = clearingRowsSet.has(rowIdx) || clearingColsSet.has(colIdx);
            return (
              <div
                key={key}
                className={`grid-cell ${cell ? 'filled' : ''} ${isHighlight ? 'highlight' : ''} ${isInvalid ? 'invalid' : ''} ${isPlaced ? 'placed' : ''} ${isClearing ? 'clearing' : ''}`}
                style={{ backgroundColor: cell || undefined }}
              />
            );
          })
        )}
      </div>
      <p className="grid-caption">{GRID_SIZE}x{GRID_SIZE} puzzle grid</p>
    </div>
  );
}

export default memo(Grid);
