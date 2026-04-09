import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Grid from './components/Grid';
import BlockPiece from './components/BlockPiece';
import Leaderboard from './components/Leaderboard';
import GameHeader from './components/GameHeader';
import LobbyPanel from './components/LobbyPanel';
import { canPlaceShape, detectCompletedLines, placeShape } from './utils/game';
import { clientToGridIndex } from './utils/placement';
import { api } from './services/api';
import { createGameSocket } from './services/socket';

const EMPTY_ARRAY = [];

function App() {
  const [playerName, setPlayerName] = useState(() => localStorage.getItem('bp-player-name') || '');
  const [roomInput, setRoomInput] = useState('');
  const [roomId, setRoomId] = useState('');
  const [playerId, setPlayerId] = useState('');
  const [roomState, setRoomState] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('Create or join a room to start multiplayer.');
  const [messageType, setMessageType] = useState('info');

  const [highlightCells, setHighlightCells] = useState([]);
  const [invalidCells, setInvalidCells] = useState([]);
  const [placedCells, setPlacedCells] = useState([]);
  const [clearingRows, setClearingRows] = useState([]);
  const [clearingCols, setClearingCols] = useState([]);
  const [dragState, setDragState] = useState(null);

  const highlightKeyRef = useRef('');
  const placedTimeoutRef = useRef(null);
  const clearTimeoutRef = useRef(null);
  const socketRef = useRef(null);
  const previousRoomRef = useRef(null);
  const playerIdRef = useRef('');
  const boardRef = useRef(null);

  const myPlayer = useMemo(
    () => roomState?.players?.find((p) => p.id === playerId) || null,
    [roomState, playerId]
  );

  const opponentPlayer = useMemo(
    () => roomState?.players?.find((p) => p.id !== playerId) || null,
    [roomState, playerId]
  );

  const myRack = myPlayer?.rack || EMPTY_ARRAY;
  const draggedShape = dragState ? myRack[dragState.slotIndex] : null;
  const isMyTurn = roomState?.currentTurn === playerId && roomState?.status === 'active';
  const isGameFinished = roomState?.status === 'finished';

  const bestScore = useMemo(() => {
    const raw = Number(localStorage.getItem('bp-best-score') || 0);
    const current = Number(myPlayer?.score || 0);
    return Math.max(raw, current);
  }, [myPlayer?.score]);

  const isConnected = Boolean(roomId && playerId && roomState);
  const canCreate = playerName.trim().length >= 2 && !isConnected;
  const canJoin = playerName.trim().length >= 2 && roomInput.trim().length >= 4 && !isConnected;
  const canResume = playerName.trim().length >= 2 && !isConnected;
  const canSaveGame = Boolean(isConnected);
  const canUndo = Boolean(myPlayer?.canUndo && isMyTurn);
  const canSaveScore = Boolean(myPlayer?.score);

  const setNotice = useCallback((type, text) => {
    setMessageType(type);
    setMessage(text);
  }, []);

  useEffect(() => {
    if ((myPlayer?.score || 0) > Number(localStorage.getItem('bp-best-score') || 0)) {
      localStorage.setItem('bp-best-score', String(myPlayer.score));
    }
  }, [myPlayer?.score]);

  useEffect(() => {
    if (playerName.trim().length >= 2) {
      localStorage.setItem('bp-player-name', playerName.trim());
    }
  }, [playerName]);

  useEffect(() => {
    playerIdRef.current = playerId;
  }, [playerId]);

  const loadLeaderboard = useCallback(async () => {
    try {
      const data = await api.getLeaderboard();
      setLeaderboard(data);
    } catch {
      // Ignore leaderboard fetch errors.
    }
  }, []);

  useEffect(() => {
    loadLeaderboard();
  }, [loadLeaderboard]);

  useEffect(() => {
    const socket = createGameSocket();
    socketRef.current = socket;

    socket.on('room:state', ({ room }) => {
      const previous = previousRoomRef.current;
      previousRoomRef.current = room;
      setRoomState(room);

      if (previous?.grid && room?.grid) {
        const changed = [];
        for (let row = 0; row < room.grid.length; row += 1) {
          for (let col = 0; col < room.grid[row].length; col += 1) {
            if (previous.grid[row][col] !== room.grid[row][col]) {
              changed.push([col, row]);
            }
          }
        }

        if (changed.length > 0) {
          setPlacedCells(changed);
          if (placedTimeoutRef.current) {
            clearTimeout(placedTimeoutRef.current);
          }
          placedTimeoutRef.current = setTimeout(() => setPlacedCells([]), 220);
        }
      }

      if (room?.status === 'finished') {
        setNotice('info', 'Game finished. Winner declared on dashboard.');
      }
    });

    socket.on('room:error', ({ message: nextMessage }) => {
      setNotice('error', nextMessage || 'Room error');
    });

    socket.on('game:error', ({ message: nextMessage }) => {
      setNotice('error', nextMessage || 'Invalid move');
    });

    socket.on('game:finished', ({ winnerId }) => {
      const activePlayerId = playerIdRef.current;
      if (!winnerId) {
        setNotice('info', 'Game over. It is a draw.');
      } else if (winnerId === activePlayerId) {
        setNotice('success', 'Game over. You won!');
      } else {
        setNotice('warning', 'Game over. Opponent won.');
      }
    });

    return () => {
      if (placedTimeoutRef.current) {
        clearTimeout(placedTimeoutRef.current);
      }
      if (clearTimeoutRef.current) {
        clearTimeout(clearTimeoutRef.current);
      }
      socket.disconnect();
    };
  }, [setNotice]);

  const clearDropPreview = useCallback(() => {
    setHighlightCells([]);
    setInvalidCells([]);
    highlightKeyRef.current = '';
  }, []);

  const getVisibleProjectedCells = useCallback((shape, col, row, grid) => {
    return shape.cells
      .map(([dx, dy]) => [col + dx, row + dy])
      .filter(([c, r]) => c >= 0 && r >= 0 && r < grid.length && c < grid[r].length);
  }, []);

  const runPlacementPreview = useCallback((shape, pointerCol, pointerRow, clientX, clientY) => {
    if (!boardRef.current || !roomState) {
      clearDropPreview();
      return null;
    }

    const hovered = clientToGridIndex(clientX, clientY, boardRef.current);
    if (!hovered) {
      clearDropPreview();
      return null;
    }

    const anchorCol = hovered.col - pointerCol;
    const anchorRow = hovered.row - pointerRow;
    const key = `${shape.token}-${anchorCol}-${anchorRow}`;
    if (key === highlightKeyRef.current) {
      return { anchorCol, anchorRow, canPlace: canPlaceShape(roomState.grid, shape, anchorCol, anchorRow) };
    }

    highlightKeyRef.current = key;
    const projectedCells = shape.cells.map(([dx, dy]) => [anchorCol + dx, anchorRow + dy]);
    const canPlace = canPlaceShape(roomState.grid, shape, anchorCol, anchorRow);

    if (canPlace) {
      setInvalidCells([]);
      setHighlightCells(projectedCells);
    } else {
      setHighlightCells([]);
      setInvalidCells(getVisibleProjectedCells(shape, anchorCol, anchorRow, roomState.grid));
    }

    return { anchorCol, anchorRow, canPlace };
  }, [clearDropPreview, getVisibleProjectedCells, roomState]);

  const finishMoveIfValid = useCallback((shape, slotIndex, anchorCol, anchorRow) => {
    if (!roomState || !socketRef.current || !canPlaceShape(roomState.grid, shape, anchorCol, anchorRow)) {
      return false;
    }

    const withShape = placeShape(roomState.grid, shape, anchorCol, anchorRow);
    const { rowsToClear, colsToClear } = detectCompletedLines(withShape);
    if (rowsToClear.length || colsToClear.length) {
      setClearingRows(rowsToClear);
      setClearingCols(colsToClear);
      if (clearTimeoutRef.current) {
        clearTimeout(clearTimeoutRef.current);
      }
      clearTimeoutRef.current = setTimeout(() => {
        setClearingRows([]);
        setClearingCols([]);
      }, 220);
    }

    socketRef.current.emit('game:move', {
      roomId,
      playerId,
      move: { slotIndex, col: anchorCol, row: anchorRow }
    });
    return true;
  }, [playerId, roomId, roomState]);

  const playBeep = useCallback((frequency = 620) => {
    try {
      const context = new (window.AudioContext || window.webkitAudioContext)();
      const osc = context.createOscillator();
      const gain = context.createGain();
      osc.type = 'triangle';
      osc.frequency.value = frequency;
      gain.gain.value = 0.02;
      osc.connect(gain);
      gain.connect(context.destination);
      osc.start();
      osc.stop(context.currentTime + 0.08);
    } catch {
      // Ignore sound failures.
    }
  }, []);

  const handlePieceDragStart = useCallback(({ slotIndex, token, pointerCol, pointerRow, clientX, clientY }) => {
    if (!isMyTurn || !roomState || isGameFinished) {
      return;
    }

    const shape = myRack[slotIndex];
    if (!shape || shape.token !== token) {
      return;
    }

    setDragState({
      slotIndex,
      token,
      pointerCol,
      pointerRow,
      clientX,
      clientY
    });
  }, [isGameFinished, isMyTurn, myRack, roomState]);

  useEffect(() => {
    if (!dragState) {
      return undefined;
    }

    const onMouseMove = (event) => {
      setDragState((prev) => (prev ? { ...prev, clientX: event.clientX, clientY: event.clientY } : prev));
      const shape = myRack[dragState.slotIndex];
      if (!shape) {
        return;
      }
      runPlacementPreview(shape, dragState.pointerCol, dragState.pointerRow, event.clientX, event.clientY);
    };

    const onMouseUp = (event) => {
      const shape = myRack[dragState.slotIndex];
      if (shape) {
        const preview = runPlacementPreview(
          shape,
          dragState.pointerCol,
          dragState.pointerRow,
          event.clientX,
          event.clientY
        );

        if (preview && preview.canPlace) {
          const placed = finishMoveIfValid(shape, dragState.slotIndex, preview.anchorCol, preview.anchorRow);
          if (placed) {
            playBeep(700);
          }
        }
      }

      setDragState(null);
      clearDropPreview();
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [clearDropPreview, dragState, finishMoveIfValid, myRack, playBeep, runPlacementPreview]);

  const createRoom = useCallback(async () => {
    try {
      setLoading(true);
      const sanitized = playerName.trim();
      const response = await api.createRoom(sanitized);
      setPlayerId(response.playerId);
      setRoomId(response.roomId);
      setRoomInput(response.roomId);
      setRoomState(response.room);
      socketRef.current?.emit('room:create', {
        roomId: response.roomId,
        playerId: response.playerId,
        playerName: sanitized
      });
      socketRef.current?.emit('room:sync', { roomId: response.roomId });
      setNotice('success', `Room ${response.roomId} created. Share it with your opponent.`);
    } catch (error) {
      setNotice('error', error.message);
    } finally {
      setLoading(false);
    }
  }, [playerName, setNotice]);

  const joinRoom = useCallback(async () => {
    try {
      setLoading(true);
      const sanitized = playerName.trim();
      const targetRoom = roomInput.trim().toUpperCase();
      const response = await api.joinRoom(targetRoom, sanitized);
      setPlayerId(response.playerId);
      setRoomId(response.roomId);
      setRoomState(response.room);
      socketRef.current?.emit('room:join', {
        roomId: response.roomId,
        playerId: response.playerId,
        playerName: sanitized
      });
      socketRef.current?.emit('room:sync', { roomId: response.roomId });
      setNotice('success', `Joined room ${response.roomId}. Waiting for turns.`);
    } catch (error) {
      setNotice('error', error.message);
    } finally {
      setLoading(false);
    }
  }, [playerName, roomInput, setNotice]);

  const resumeGame = useCallback(async () => {
    try {
      setLoading(true);
      const sanitized = playerName.trim();
      const response = await api.resumeGame(sanitized);
      setPlayerId(response.playerId);
      setRoomId(response.roomId);
      setRoomInput(response.roomId);
      setRoomState(response.room);
      socketRef.current?.emit('room:sync', { roomId: response.roomId });
      setNotice('success', `Resumed latest session in room ${response.roomId}.`);
    } catch (error) {
      setNotice('error', error.message);
    } finally {
      setLoading(false);
    }
  }, [playerName, setNotice]);

  const saveGame = useCallback(async () => {
    if (!roomId || !playerId || !playerName.trim()) {
      return;
    }

    try {
      await api.saveGame(roomId, playerId, playerName.trim());
      setNotice('success', 'Game state saved. You can resume later.');
    } catch (error) {
      setNotice('error', error.message);
    }
  }, [playerId, playerName, roomId, setNotice]);

  const saveScore = useCallback(async () => {
    if (!myPlayer?.score) {
      return;
    }

    try {
      await api.saveScore(playerName.trim(), myPlayer.score);
      await loadLeaderboard();
      setNotice('success', 'Score saved to leaderboard.');
    } catch (error) {
      setNotice('error', error.message);
    }
  }, [loadLeaderboard, myPlayer?.score, playerName, setNotice]);

  const undoMove = useCallback(() => {
    if (!socketRef.current || !roomId || !playerId) {
      return;
    }
    socketRef.current.emit('game:undo', { roomId, playerId });
  }, [playerId, roomId]);

  const resetSession = useCallback(() => {
    setRoomId('');
    setRoomInput('');
    setPlayerId('');
    setRoomState(null);
    previousRoomRef.current = null;
    clearDropPreview();
    setPlacedCells([]);
    setClearingRows([]);
    setClearingCols([]);
    setNotice('info', 'Session reset. Create or join a new room.');
  }, [clearDropPreview, setNotice]);

  const statusText = useMemo(() => {
    if (!roomState) {
      return 'Not Connected';
    }

    if (roomState.status === 'waiting') {
      return 'Waiting Opponent';
    }

    if (roomState.status === 'finished') {
      if (!roomState.winnerId) {
        return 'Draw';
      }
      return roomState.winnerId === playerId ? 'You Won' : 'You Lost';
    }

    return 'Match Live';
  }, [playerId, roomState]);

  const turnText = isGameFinished
    ? 'Game ended'
    : isMyTurn
      ? 'Your turn'
      : roomState
        ? "Opponent's turn"
        : 'Connect first';

  return (
    <div className="app-shell">
      <GameHeader
        score={myPlayer?.score || 0}
        opponentScore={opponentPlayer?.score || 0}
        bestScore={bestScore}
        statusText={statusText}
        turnText={turnText}
        roomId={roomId}
        playersOnline={roomState?.players?.length || 0}
      />

      <LobbyPanel
        playerName={playerName}
        roomInput={roomInput}
        roomId={roomId}
        message={message}
        messageType={messageType}
        loading={loading}
        isConnected={isConnected}
        onPlayerNameChange={setPlayerName}
        onRoomInputChange={setRoomInput}
        onCreateRoom={createRoom}
        onJoinRoom={joinRoom}
        onResumeGame={resumeGame}
        onSaveGame={saveGame}
        onUndoMove={undoMove}
        onSaveScore={saveScore}
        onResetSession={resetSession}
        canCreate={canCreate}
        canJoin={canJoin}
        canResume={canResume}
        canSaveGame={canSaveGame}
        canUndo={canUndo}
        canSaveScore={canSaveScore}
      />

      <div className="game-layout pro-layout">
        <Grid
          grid={roomState?.grid || Array.from({ length: 10 }, () => Array(10).fill(null))}
          boardRef={boardRef}
          highlightCells={highlightCells}
          invalidCells={invalidCells}
          placedCells={placedCells}
          clearingRows={clearingRows}
          clearingCols={clearingCols}
        />

        <div className="panel rack-panel">
          <h3>{isMyTurn ? 'Your Blocks' : 'Waiting Turn'}</h3>
          <div className="rack-list">
            {myRack.length === 0 ? (
              <p className="rack-note">Join/create room to receive blocks.</p>
            ) : (
              myRack.map((shape, idx) =>
                shape ? (
                  <BlockPiece
                    key={shape.token}
                    shape={shape}
                    slotIndex={idx}
                    isDisabled={!isMyTurn || isGameFinished}
                    onDragStart={handlePieceDragStart}
                    onDragEnd={clearDropPreview}
                  />
                ) : (
                  <div key={`empty-${idx}`} className="piece-card empty-slot">
                    <span>Used</span>
                  </div>
                )
              )
            )}
          </div>
        </div>

        <Leaderboard entries={leaderboard} />
      </div>

      {dragState && draggedShape ? (
        <div
          className="drag-ghost"
          style={{
            left: dragState.clientX + 12,
            top: dragState.clientY + 12
          }}
        >
          <BlockPiece shape={draggedShape} slotIndex={-1} isDisabled />
        </div>
      ) : null}
    </div>
  );
}

export default App;
