const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema(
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
      required: true,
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

scoreSchema.index({ score: -1, date: 1 });

module.exports = mongoose.model('Score', scoreSchema);
