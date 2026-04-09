const mongoose = require('mongoose');

const gameSaveSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, index: true },
    playerId: { type: String, required: true, index: true },
    playerName: { type: String, required: true, trim: true },
    state: { type: mongoose.Schema.Types.Mixed, required: true },
    date: { type: Date, default: Date.now }
  },
  { timestamps: true, versionKey: false }
);

gameSaveSchema.index({ playerId: 1, updatedAt: -1 });

module.exports = mongoose.model('GameSave', gameSaveSchema);
