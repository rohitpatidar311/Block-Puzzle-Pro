const crypto = require('crypto');
const Room = require('../models/Room');
const roomStore = require('../services/roomStore');
const { buildInitialRoom } = require('../utils/gameEngine');

function generateRoomId() {
  return crypto.randomBytes(3).toString('hex').toUpperCase();
}

function sanitizeRoom(room) {
  if (!room) {
    return null;
  }

  return {
    roomId: room.roomId,
    status: room.status,
    currentTurn: room.currentTurn,
    winnerId: room.winnerId,
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      score: p.score,
      comboCount: p.comboCount,
      rack: p.rack,
      canUndo: p.canUndo
    })),
    grid: room.grid
  };
}

async function createRoom(req, res, next) {
  try {
    const playerName = String(req.body.playerName || '').trim();
    if (playerName.length < 2 || playerName.length > 30) {
      return res.status(400).json({ message: 'playerName must be 2-30 characters' });
    }

    const roomId = generateRoomId();
    const playerId = crypto.randomUUID();
    const room = buildInitialRoom(roomId, playerName, playerId, null);
    roomStore.createRoom(room);

    await Room.findOneAndUpdate(
      { roomId },
      {
        roomId,
        status: 'waiting',
        players: [{ playerId, playerName }]
      },
      { upsert: true, new: true }
    );

    return res.status(201).json({ roomId, playerId, room: sanitizeRoom(room) });
  } catch (error) {
    return next(error);
  }
}

async function joinRoom(req, res, next) {
  try {
    const { roomId } = req.params;
    const playerName = String(req.body.playerName || '').trim();

    if (playerName.length < 2 || playerName.length > 30) {
      return res.status(400).json({ message: 'playerName must be 2-30 characters' });
    }

    const room = roomStore.getRoom(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.players.length >= 2) {
      return res.status(400).json({ message: 'Room already full' });
    }

    const playerId = crypto.randomUUID();
    room.players.push({
      id: playerId,
      socketId: null,
      name: playerName,
      score: 0,
      comboCount: 0,
      rack: room.players[0].rack.map((shape) => (shape ? { ...shape } : null)),
      canUndo: false
    });
    room.status = 'active';

    await Room.findOneAndUpdate(
      { roomId },
      {
        status: 'active',
        players: room.players.map((p) => ({ playerId: p.id, playerName: p.name }))
      },
      { upsert: true, new: true }
    );

    return res.status(200).json({ roomId, playerId, room: sanitizeRoom(room) });
  } catch (error) {
    return next(error);
  }
}

async function advanceTurn(req, res, next) {
  try {
    const { roomId } = req.params;
    const { playerId } = req.body;
    const room = roomStore.getRoom(roomId);

    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    if (room.currentTurn !== playerId) {
      return res.status(403).json({ message: 'Only current turn player can advance' });
    }

    const currentIndex = room.players.findIndex((p) => p.id === playerId);
    if (currentIndex === -1) {
      return res.status(404).json({ message: 'Player not in room' });
    }

    const nextIndex = (currentIndex + 1) % room.players.length;
    room.currentTurn = room.players[nextIndex].id;

    return res.status(200).json({ room: sanitizeRoom(room) });
  } catch (error) {
    return next(error);
  }
}

function getRoomState(req, res) {
  const { roomId } = req.params;
  const room = roomStore.getRoom(roomId);

  if (!room) {
    return res.status(404).json({ message: 'Room not found' });
  }

  return res.status(200).json({ room: sanitizeRoom(room) });
}

module.exports = {
  createRoom,
  joinRoom,
  advanceTurn,
  getRoomState,
  sanitizeRoom
};
