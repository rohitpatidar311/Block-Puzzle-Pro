const GameSave = require('../models/GameSave');
const Room = require('../models/Room');
const roomStore = require('../services/roomStore');

async function saveGameState(req, res, next) {
  try {
    const { roomId } = req.params;
    const { playerId, playerName } = req.body;

    if (!playerId || !playerName) {
      return res.status(400).json({ message: 'playerId and playerName are required' });
    }

    const room = roomStore.getRoom(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }

    await GameSave.findOneAndUpdate(
      { roomId, playerId },
      {
        roomId,
        playerId,
        playerName,
        state: room,
        date: new Date()
      },
      { upsert: true, new: true }
    );

    return res.status(200).json({ message: 'Game state saved successfully' });
  } catch (error) {
    return next(error);
  }
}

async function resumeLastSession(req, res, next) {
  try {
    const { playerName } = req.params;
    const session = await GameSave.findOne({ playerName })
      .sort({ updatedAt: -1 })
      .lean();

    if (!session) {
      return res.status(404).json({ message: 'No saved session found' });
    }

    roomStore.createRoom(session.state);

    return res.status(200).json({
      roomId: session.roomId,
      playerId: session.playerId,
      room: session.state
    });
  } catch (error) {
    return next(error);
  }
}

async function syncFinishedRoom(req, res, next) {
  try {
    const { roomId, winnerId } = req.body;
    if (!roomId) {
      return res.status(400).json({ message: 'roomId is required' });
    }

    await Room.findOneAndUpdate(
      { roomId },
      {
        status: 'finished',
        winnerId: winnerId || null
      },
      { new: true }
    );

    return res.status(200).json({ message: 'Room status synced' });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  saveGameState,
  resumeLastSession,
  syncFinishedRoom
};
