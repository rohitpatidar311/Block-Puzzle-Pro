import React, { memo } from 'react';

function GameHeader({
  title = 'Block Puzzle Game',
  score,
  opponentScore,
  bestScore,
  statusText,
  turnText,
  roomId,
  playersOnline
}) {
  return (
    <header className="game-header panel">
      <div className="header-title-wrap">
        <p className="header-eyebrow">Multiplayer Pro</p>
        <h1>{title}</h1>
        <p className="header-meta">Room: {roomId || 'N/A'} • Players: {playersOnline}/2</p>
      </div>
      <div className="header-stats">
        <div className="stat-card">
          <span>Current Score</span>
          <strong>{score}</strong>
        </div>
        <div className="stat-card">
          <span>Opponent Score</span>
          <strong>{opponentScore}</strong>
        </div>
        <div className="stat-card">
          <span>Best</span>
          <strong>{bestScore}</strong>
        </div>
        <div className="stat-card status">
          <span>Status</span>
          <strong>{statusText}</strong>
          <small>{turnText}</small>
        </div>
      </div>
    </header>
  );
}

export default memo(GameHeader);
