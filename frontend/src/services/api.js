const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || 'Request failed');
  }

  return data;
}

export const api = {
  createRoom: (playerName) => request('/rooms', {
    method: 'POST',
    body: JSON.stringify({ playerName })
  }),
  joinRoom: (roomId, playerName) => request(`/rooms/${roomId}/join`, {
    method: 'POST',
    body: JSON.stringify({ playerName })
  }),
  getLeaderboard: () => request('/scores/leaderboard/top-10'),
  saveScore: (playerName, score) => request('/scores', {
    method: 'POST',
    body: JSON.stringify({ playerName, score })
  }),
  saveGame: (roomId, playerId, playerName) => request(`/games/${roomId}/save`, {
    method: 'POST',
    body: JSON.stringify({ playerId, playerName })
  }),
  resumeGame: (playerName) => request(`/games/resume/${encodeURIComponent(playerName)}`)
};

export { API_BASE_URL };
