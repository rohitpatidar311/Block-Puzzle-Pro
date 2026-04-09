const roomStore = require('../services/roomStore');
const Room = require('../models/Room');
const {
  applyPlayerMove,
  resolveTurnAndGameOver,
  undoLastMove,
  buildInitialRoom
} = require('../utils/gameEngine');
const { sanitizeRoom } = require('../controllers/roomController');

function emitRoomState(io, room) {
  io.to(room.roomId).emit('room:state', { room: sanitizeRoom(room) });
}

function attachGameSocket(io) {
  io.on('connection', (socket) => {
    socket.on('room:create', async ({ roomId, playerId, playerName }) => {
      if (!roomId || !playerId || !playerName) {
        socket.emit('room:error', { message: 'roomId, playerId and playerName are required' });
        return;
      }

      let room = roomStore.getRoom(roomId);
      if (!room) {
        room = buildInitialRoom(roomId, playerName, playerId, socket.id);
        roomStore.createRoom(room);
      } else {
        const player = room.players.find((p) => p.id === playerId);
        if (player) {
          player.socketId = socket.id;
        }
      }

      socket.join(roomId);
      await Room.findOneAndUpdate(
        { roomId },
        {
          roomId,
          status: room.status,
          players: room.players.map((p) => ({ playerId: p.id, playerName: p.name }))
        },
        { upsert: true, new: true }
      );
      emitRoomState(io, room);
    });

    socket.on('room:join', async ({ roomId, playerId, playerName }) => {
      const room = roomStore.getRoom(roomId);
      if (!room) {
        socket.emit('room:error', { message: 'Room not found' });
        return;
      }

      let player = room.players.find((p) => p.id === playerId);
      if (!player) {
        if (room.players.length >= 2) {
          socket.emit('room:error', { message: 'Room is full' });
          return;
        }

        player = {
          id: playerId,
          socketId: socket.id,
          name: playerName,
          score: 0,
          comboCount: 0,
          rack: room.players[0].rack.map((s) => (s ? { ...s } : null)),
          canUndo: false
        };
        room.players.push(player);
        room.status = 'active';
      } else {
        player.socketId = socket.id;
      }

      socket.join(roomId);

      await Room.findOneAndUpdate(
        { roomId },
        {
          status: room.status,
          players: room.players.map((p) => ({ playerId: p.id, playerName: p.name }))
        },
        { new: true }
      );

      emitRoomState(io, room);
    });

    socket.on('game:move', ({ roomId, playerId, move }) => {
      const room = roomStore.getRoom(roomId);
      if (!room) {
        socket.emit('room:error', { message: 'Room not found' });
        return;
      }

      const result = applyPlayerMove(room, playerId, move);
      if (result.error) {
        socket.emit('game:error', { message: result.error });
        return;
      }

      resolveTurnAndGameOver(room);
      emitRoomState(io, room);

      if (room.status === 'finished') {
        io.to(room.roomId).emit('game:finished', {
          winnerId: room.winnerId,
          room: sanitizeRoom(room)
        });
      }
    });

    socket.on('game:undo', ({ roomId, playerId }) => {
      const room = roomStore.getRoom(roomId);
      if (!room) {
        socket.emit('room:error', { message: 'Room not found' });
        return;
      }

      const result = undoLastMove(room, playerId);
      if (result.error) {
        socket.emit('game:error', { message: result.error });
        return;
      }

      emitRoomState(io, room);
    });

    socket.on('room:sync', ({ roomId }) => {
      const room = roomStore.getRoom(roomId);
      if (!room) {
        return;
      }
      socket.join(roomId);
      emitRoomState(io, room);
    });
  });
}

module.exports = {
  attachGameSocket
};
