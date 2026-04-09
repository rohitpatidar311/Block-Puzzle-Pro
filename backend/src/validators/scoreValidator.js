function validatePlayerName(playerName) {
  if (typeof playerName !== 'string') {
    return 'playerName must be a string';
  }

  const trimmed = playerName.trim();
  if (trimmed.length < 2 || trimmed.length > 30) {
    return 'playerName must be 2-30 characters';
  }

  return null;
}

function validateScore(score) {
  if (typeof score !== 'number' || Number.isNaN(score)) {
    return 'score must be a valid number';
  }

  if (!Number.isInteger(score) || score < 0) {
    return 'score must be a non-negative integer';
  }

  return null;
}

function validateOptionalDate(date) {
  if (date === undefined) {
    return null;
  }

  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return 'date must be a valid date value';
  }

  return null;
}

function validateSaveScoreBody(req, res, next) {
  const { playerName, score, date } = req.body;

  const playerNameError = validatePlayerName(playerName);
  if (playerNameError) {
    return res.status(400).json({ message: playerNameError });
  }

  const scoreError = validateScore(score);
  if (scoreError) {
    return res.status(400).json({ message: scoreError });
  }

  const dateError = validateOptionalDate(date);
  if (dateError) {
    return res.status(400).json({ message: dateError });
  }

  return next();
}

function validateCreateSessionBody(req, res, next) {
  const { playerName, score, date } = req.body;

  const playerNameError = validatePlayerName(playerName);
  if (playerNameError) {
    return res.status(400).json({ message: playerNameError });
  }

  if (score !== undefined) {
    const scoreError = validateScore(score);
    if (scoreError) {
      return res.status(400).json({ message: scoreError });
    }
  }

  const dateError = validateOptionalDate(date);
  if (dateError) {
    return res.status(400).json({ message: dateError });
  }

  return next();
}

module.exports = {
  validateSaveScoreBody,
  validateCreateSessionBody
};
