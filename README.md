# Block Puzzle Pro (Multiplayer)

Production-style Block Puzzle upgrade with real-time turn-based multiplayer.

## Tech Stack

- Frontend: React + Hooks + Vite
- Backend: Node.js + Express + Socket.io
- Realtime: Socket.io
- Database: MongoDB + Mongoose

## Features

- Turn-based multiplayer with room ID
- Real-time room sync and opponent score updates
- Winner declaration at game end
- Save score + Top 10 leaderboard
- Save and resume last session
- Valid/invalid block placement highlighting
- Combo scoring on consecutive line clears
- Undo last move (basic power-up)
- Responsive dashboard UI (current score, opponent score, turn indicator)
- Smooth animations + simple sound effect on move

## Project Structure

```text
GameForRohit/
  frontend/
    src/
      components/
        BlockPiece.jsx
        GameHeader.jsx
        Grid.jsx
        Leaderboard.jsx
      services/
        api.js
        socket.js
      utils/
        game.js
        shapes.js
      App.jsx
      main.jsx
      styles.css
    .env.example
    package.json

  backend/
    src/
      controllers/
        gameController.js
        roomController.js
        scoreController.js
        sessionController.js
      middleware/
        errorHandler.js
      models/
        GameSave.js
        PlayerSession.js
        Room.js
        Score.js
      routes/
        gameRoutes.js
        roomRoutes.js
        scoreRoutes.js
        sessionRoutes.js
      services/
        roomStore.js
      socket/
        gameSocket.js
      utils/
        gameEngine.js
        shapes.js
      server.js
    .env.example
    package.json
```

## Backend API

### Room APIs

- `POST /api/rooms`
  - Create room
  - Body: `{ "playerName": "Rohit" }`

- `POST /api/rooms/:roomId/join`
  - Join existing room
  - Body: `{ "playerName": "Aman" }`

- `GET /api/rooms/:roomId`
  - Get room state

- `POST /api/rooms/:roomId/turn`
  - Manual turn management endpoint
  - Body: `{ "playerId": "..." }`

### Game State APIs

- `POST /api/games/:roomId/save`
  - Save in-progress game snapshot
  - Body: `{ "playerId": "...", "playerName": "Rohit" }`

- `GET /api/games/resume/:playerName`
  - Resume latest saved session by player name

### Leaderboard APIs

- `POST /api/scores`
  - Save score
  - Body: `{ "playerName": "Rohit", "score": 120 }`

- `GET /api/scores/leaderboard/top-10`
  - Fetch top 10 leaderboard

## Socket.io Events

### Client -> Server

- `room:create` `{ roomId, playerId, playerName }`
- `room:join` `{ roomId, playerId, playerName }`
- `room:sync` `{ roomId }`
- `game:move` `{ roomId, playerId, move: { slotIndex, col, row } }`
- `game:undo` `{ roomId, playerId }`

### Server -> Client

- `room:state` `{ room }`
- `room:error` `{ message }`
- `game:error` `{ message }`
- `game:finished` `{ winnerId, room }`

## MongoDB Schemas

- `Score`: `playerName`, `score`, `date`
- `Room`: `roomId`, `status`, `players`, `winnerId`
- `GameSave`: `roomId`, `playerId`, `playerName`, `state`, `date`
- `PlayerSession`: retained from previous version

## Local Setup

### 1) Backend

```bash
cd backend
npm install
cp .env.example .env
```

Update `.env` if needed:

- `PORT=5000`
- `MONGODB_URI=mongodb://127.0.0.1:27017/block_puzzle`
- `CLIENT_URL=http://localhost:5173`

Run backend:

```bash
npm run dev
```

### 2) Frontend

Open a new terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

`frontend/.env` should contain:

```env
VITE_API_URL=http://localhost:5000/api
```

## Run Multiplayer Locally

1. Open app in Browser Tab A and Tab B (or two browsers).
2. In Tab A: enter name -> click **Create Room**.
3. Copy room ID shown in lobby.
4. In Tab B: enter name + room ID -> click **Join Room**.
5. Play turns alternately. Only current-turn player can place.
6. Use **Undo Last Move** on your turn (if available).
7. Save progress with **Save Game**, resume with **Resume Last Session**.
8. Save final score to leaderboard with **Save Score**.

## Notes

- Game-over triggers when both players have no valid moves.
- Winner is highest score; tie is draw.
- Sound is a lightweight synthesized beep (no external audio file needed).
