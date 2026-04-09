import React, { memo } from 'react';

function Leaderboard({ entries }) {
  return (
    <div className="panel leaderboard">
      <h2>Leaderboard</h2>
      {entries.length === 0 ? (
        <p className="leaderboard-empty">No scores yet.</p>
      ) : (
        <ul>
          {entries.map((entry, index) => (
            <li key={entry._id || `${entry.playerName}-${entry.date}-${index}`}>
              <span>{index + 1}. {entry.playerName}</span>
              <strong>{entry.score}</strong>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default memo(Leaderboard);
