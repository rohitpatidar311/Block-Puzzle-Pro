import { GRID_SIZE } from './game';

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

export function getGridMetrics(gridElement, size = GRID_SIZE) {
  const rect = gridElement.getBoundingClientRect();
  const styles = window.getComputedStyle(gridElement);
  const gap = Number.parseFloat(styles.columnGap || styles.gap || '0') || 0;
  const cellSize = (rect.width - gap * (size - 1)) / size;

  return { rect, gap, cellSize };
}

export function clientToGridIndex(clientX, clientY, gridElement, size = GRID_SIZE) {
  const { rect, gap, cellSize } = getGridMetrics(gridElement, size);
  const relativeX = clientX - rect.left;
  const relativeY = clientY - rect.top;

  if (relativeX < 0 || relativeY < 0 || relativeX > rect.width || relativeY > rect.height) {
    return null;
  }

  const step = cellSize + gap;
  const roughCol = Math.floor(relativeX / step);
  const roughRow = Math.floor(relativeY / step);

  const col = clamp(roughCol, 0, size - 1);
  const row = clamp(roughRow, 0, size - 1);

  return { col, row };
}

