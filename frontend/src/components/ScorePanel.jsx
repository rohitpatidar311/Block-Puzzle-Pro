import React, { memo } from 'react';

function ScorePanel({ score, gameOver, onRestart, onSaveScore, isSaving, scorePulse = false }) {
  return (
    <div className="panel">
      <h2>Game Controls</h2>
      <p className="score-label">Live Score</p>
      <p className={`score-value ${scorePulse ? 'score-pulse' : ''}`}>{score}</p>

      {gameOver ? <p className="game-over">No valid moves left. Game over!</p> : null}

      <div className="panel-actions">
        <button type="button" onClick={onRestart}>
          New Game
        </button>
        <button type="button" onClick={onSaveScore} disabled={isSaving}>
          {isSaving ? 'Saving...' : 'Save Score'}
        </button>
      </div>
    </div>
  );
}

export default memo(ScorePanel);
