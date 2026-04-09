const Score = require('../models/Score');

async function saveScore(req, res, next) {
  try {
    const { playerName, score, date } = req.body;

    const created = await Score.create({
      playerName: playerName.trim(),
      score,
      ...(date ? { date: new Date(date) } : {})
    });

    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
}

async function getTopLeaderboard(_req, res, next) {
  try {
    const topScores = await Score.find({})
      .sort({ score: -1, date: 1 })
      .limit(10)
      .lean();

    return res.status(200).json(topScores);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  saveScore,
  getTopLeaderboard
};
