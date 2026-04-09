export const GRID_SIZE = 10;

export function createEmptyGrid() {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
}

export function canPlaceShape(grid, shape, anchorCol, anchorRow) {
  return shape.cells.every(([dx, dy]) => {
    const col = anchorCol + dx;
    const row = anchorRow + dy;

    if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) {
      return false;
    }

    return grid[row][col] === null;
  });
}

export function placeShape(grid, shape, anchorCol, anchorRow) {
  const nextGrid = grid.map((row) => [...row]);

  shape.cells.forEach(([dx, dy]) => {
    const col = anchorCol + dx;
    const row = anchorRow + dy;
    nextGrid[row][col] = shape.color;
  });

  return nextGrid;
}

export function clearCompletedLines(grid) {
  const { rowsToClear, colsToClear } = detectCompletedLines(grid);

  if (rowsToClear.length === 0 && colsToClear.length === 0) {
    return { grid, linesCleared: 0 };
  }

  const nextGrid = grid.map((row) => [...row]);

  rowsToClear.forEach((row) => {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      nextGrid[row][col] = null;
    }
  });

  colsToClear.forEach((col) => {
    for (let row = 0; row < GRID_SIZE; row += 1) {
      nextGrid[row][col] = null;
    }
  });

  const totalLines = rowsToClear.length + colsToClear.length;
  return { grid: nextGrid, linesCleared: totalLines, rowsToClear, colsToClear };
}

export function detectCompletedLines(grid) {
  const rowsToClear = [];
  const colsToClear = [];

  for (let row = 0; row < GRID_SIZE; row += 1) {
    if (grid[row].every((cell) => cell !== null)) {
      rowsToClear.push(row);
    }
  }

  for (let col = 0; col < GRID_SIZE; col += 1) {
    let full = true;
    for (let row = 0; row < GRID_SIZE; row += 1) {
      if (grid[row][col] === null) {
        full = false;
        break;
      }
    }
    if (full) {
      colsToClear.push(col);
    }
  }

  return { rowsToClear, colsToClear };
}

export function pointsForMove(shapeSize, linesCleared) {
  const placePoints = shapeSize;
  const clearBonus = linesCleared > 0 ? linesCleared * 10 : 0;
  return placePoints + clearBonus;
}

export function hasAnyValidMove(grid, shapes) {
  for (const shape of shapes) {
    if (!shape) {
      continue;
    }

    for (let row = 0; row < GRID_SIZE; row += 1) {
      for (let col = 0; col < GRID_SIZE; col += 1) {
        if (canPlaceShape(grid, shape, col, row)) {
          return true;
        }
      }
    }
  }

  return false;
}
