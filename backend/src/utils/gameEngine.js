const { generateRack } = require('./shapes');

const GRID_SIZE = 10;

function createEmptyGrid() {
  return Array.from({ length: GRID_SIZE }, () => Array(GRID_SIZE).fill(null));
}

function canPlaceShape(grid, shape, anchorCol, anchorRow) {
  return shape.cells.every(([dx, dy]) => {
    const col = anchorCol + dx;
    const row = anchorRow + dy;
    if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) {
      return false;
    }
    return grid[row][col] === null;
  });
}

function placeShape(grid, shape, anchorCol, anchorRow) {
  const next = grid.map((row) => [...row]);
  shape.cells.forEach(([dx, dy]) => {
    next[anchorRow + dy][anchorCol + dx] = shape.color;
  });
  return next;
}

function detectCompletedLines(grid) {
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

function clearLines(grid, rowsToClear, colsToClear) {
  const next = grid.map((row) => [...row]);

  rowsToClear.forEach((row) => {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      next[row][col] = null;
    }
  });

  colsToClear.forEach((col) => {
    for (let row = 0; row < GRID_SIZE; row += 1) {
      next[row][col] = null;
    }
  });

  return next;
}

function pointsForMove(shapeSize, linesCleared, comboCount) {
  const base = shapeSize + linesCleared * 10;
  const comboBonus = linesCleared > 0 ? comboCount * 5 : 0;
  return base + comboBonus;
}

function hasAnyValidMove(grid, shapes) {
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

function applyPlayerMove(room, playerId, { slotIndex, col, row }) {
  const player = room.players.find((p) => p.id === playerId);
  if (!player) {
    return { error: 'Player not found in room' };
  }

  if (room.currentTurn !== playerId) {
    return { error: 'Not your turn' };
  }

  if (playerId !== room.lastMoveBy && player.canUndo === true) {
    player.canUndo = false;
  }

  const shape = player.rack[slotIndex];
  if (!shape) {
    return { error: 'Selected block is not available' };
  }

  if (!canPlaceShape(room.grid, shape, col, row)) {
    return { error: 'Invalid placement' };
  }

  const previousSnapshot = {
    grid: room.grid.map((r) => [...r]),
    playerRack: player.rack.map((s) => (s ? { ...s } : null)),
    playerScore: player.score,
    comboCount: player.comboCount,
    currentTurn: room.currentTurn,
    lastMoveBy: room.lastMoveBy
  };

  let nextGrid = placeShape(room.grid, shape, col, row);
  const { rowsToClear, colsToClear } = detectCompletedLines(nextGrid);
  const linesCleared = rowsToClear.length + colsToClear.length;
  if (linesCleared > 0) {
    nextGrid = clearLines(nextGrid, rowsToClear, colsToClear);
  }

  room.grid = nextGrid;

  player.comboCount = linesCleared > 0 ? player.comboCount + 1 : 0;
  const movePoints = pointsForMove(shape.cells.length, linesCleared, player.comboCount);
  player.score += movePoints;

  player.rack[slotIndex] = null;
  if (player.rack.every((entry) => entry === null)) {
    player.rack = generateRack();
  }

  player.canUndo = true;
  room.undoStack[playerId] = previousSnapshot;
  room.lastMoveBy = playerId;

  const currentIndex = room.players.findIndex((p) => p.id === playerId);
  const nextIndex = (currentIndex + 1) % room.players.length;
  room.currentTurn = room.players[nextIndex].id;

  return {
    linesCleared,
    movePoints,
    room
  };
}

function resolveTurnAndGameOver(room) {
  if (room.players.length < 2) {
    return;
  }

  const currentPlayer = room.players.find((p) => p.id === room.currentTurn);
  if (!currentPlayer) {
    return;
  }

  const currentHasMove = hasAnyValidMove(room.grid, currentPlayer.rack.filter(Boolean));
  if (currentHasMove) {
    return;
  }

  const opponent = room.players.find((p) => p.id !== currentPlayer.id);
  const opponentHasMove = hasAnyValidMove(room.grid, opponent.rack.filter(Boolean));

  if (!opponentHasMove) {
    room.status = 'finished';
    if (currentPlayer.score === opponent.score) {
      room.winnerId = null;
    } else {
      room.winnerId = currentPlayer.score > opponent.score ? currentPlayer.id : opponent.id;
    }
    return;
  }

  room.currentTurn = opponent.id;
}

function undoLastMove(room, playerId) {
  const player = room.players.find((p) => p.id === playerId);
  if (!player) {
    return { error: 'Player not found' };
  }

  if (!player.canUndo || !room.undoStack[playerId]) {
    return { error: 'Undo not available' };
  }

  const snapshot = room.undoStack[playerId];
  room.grid = snapshot.grid.map((r) => [...r]);
  player.rack = snapshot.playerRack.map((s) => (s ? { ...s } : null));
  player.score = snapshot.playerScore;
  player.comboCount = snapshot.comboCount;
  room.currentTurn = snapshot.currentTurn;
  room.lastMoveBy = snapshot.lastMoveBy;
  player.canUndo = false;
  room.undoStack[playerId] = null;

  return { room };
}

function buildInitialRoom(roomId, ownerName, ownerId, ownerSocketId) {
  return {
    roomId,
    status: 'waiting',
    grid: createEmptyGrid(),
    players: [
      {
        id: ownerId,
        socketId: ownerSocketId,
        name: ownerName,
        score: 0,
        comboCount: 0,
        rack: generateRack(),
        canUndo: false
      }
    ],
    currentTurn: ownerId,
    lastMoveBy: null,
    winnerId: null,
    undoStack: {}
  };
}

module.exports = {
  GRID_SIZE,
  createEmptyGrid,
  canPlaceShape,
  hasAnyValidMove,
  applyPlayerMove,
  resolveTurnAndGameOver,
  undoLastMove,
  buildInitialRoom
};
