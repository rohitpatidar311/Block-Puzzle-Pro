const mongoose = require('mongoose');

const playerSessionSchema = new mongoose.Schema(
  {
    playerName: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 30
    },
    score: {
      type: Number,
      default: 0,
      min: 0
    },
    date: {
      type: Date,
      default: Date.now,
      required: true
    }
  },
  {
    versionKey: false
  }
);

module.exports = mongoose.model('PlayerSession', playerSessionSchema);
