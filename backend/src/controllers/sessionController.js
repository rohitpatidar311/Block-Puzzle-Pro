const PlayerSession = require('../models/PlayerSession');

async function createPlayerSession(req, res, next) {
  try {
    const { playerName, score, date } = req.body;

    const created = await PlayerSession.create({
      playerName: playerName.trim(),
      ...(typeof score === 'number' ? { score } : {}),
      ...(date ? { date: new Date(date) } : {})
    });

    return res.status(201).json(created);
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  createPlayerSession
};
