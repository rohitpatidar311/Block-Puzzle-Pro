const mongoose = require('mongoose');

const roomPlayerSchema = new mongoose.Schema(
  {
    playerId: { type: String, required: true },
    playerName: { type: String, required: true }
  },
  { _id: false }
);

const roomSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, unique: true, index: true },
    status: { type: String, enum: ['waiting', 'active', 'finished'], default: 'waiting' },
    players: { type: [roomPlayerSchema], default: [] },
    winnerId: { type: String, default: null }
  },
  { timestamps: true, versionKey: false }
);

module.exports = mongoose.model('Room', roomSchema);
