import React, { memo } from 'react';

function LobbyPanel({
  playerName,
  roomInput,
  roomId,
  message,
  messageType,
  loading,
  isConnected,
  onPlayerNameChange,
  onRoomInputChange,
  onCreateRoom,
  onJoinRoom,
  onResumeGame,
  onSaveGame,
  onUndoMove,
  onSaveScore,
  onResetSession,
  canCreate,
  canJoin,
  canResume,
  canSaveGame,
  canUndo,
  canSaveScore
}) {
  return (
    <section className="panel lobby-panel">
      <div className="lobby-header">
        <div>
          <h2>Multiplayer Lobby</h2>
          <p className="lobby-note">Create a room, share Room ID, and play turn-based in real time.</p>
        </div>
        {isConnected ? (
          <button type="button" className="secondary-btn" onClick={onResetSession}>
            New Session
          </button>
        ) : null}
      </div>

      <div className="lobby-controls">
        <input
          value={playerName}
          onChange={(event) => onPlayerNameChange(event.target.value)}
          placeholder="Your player name"
        />
        <input
          value={roomInput}
          onChange={(event) => onRoomInputChange(event.target.value.toUpperCase())}
          placeholder="Room ID (for join)"
        />
        <button type="button" onClick={onCreateRoom} disabled={!canCreate || loading}>
          Create Room
        </button>
        <button type="button" onClick={onJoinRoom} disabled={!canJoin || loading}>
          Join Room
        </button>
        <button type="button" onClick={onResumeGame} disabled={!canResume || loading}>
          Resume Last Session
        </button>
        <button type="button" onClick={onSaveGame} disabled={!canSaveGame}>
          Save Game
        </button>
        <button type="button" onClick={onUndoMove} disabled={!canUndo}>
          Undo Last Move
        </button>
        <button type="button" onClick={onSaveScore} disabled={!canSaveScore}>
          Save Score
        </button>
      </div>

      <div className="lobby-footer">
        <p className="room-badge">Room: {roomId || 'N/A'}</p>
        <p className={`message-line ${messageType}`}>{message}</p>
      </div>
    </section>
  );
}

export default memo(LobbyPanel);
