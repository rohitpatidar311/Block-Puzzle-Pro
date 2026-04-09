const rooms = new Map();

function createRoom(room) {
  rooms.set(room.roomId, room);
  return room;
}

function getRoom(roomId) {
  return rooms.get(roomId);
}

function deleteRoom(roomId) {
  rooms.delete(roomId);
}

function updateRoom(roomId, updater) {
  const room = rooms.get(roomId);
  if (!room) {
    return null;
  }

  updater(room);
  rooms.set(roomId, room);
  return room;
}

module.exports = {
  createRoom,
  getRoom,
  deleteRoom,
  updateRoom
};
