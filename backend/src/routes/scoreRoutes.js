const express = require('express');
const { saveScore, getTopLeaderboard } = require('../controllers/scoreController');
const { validateSaveScoreBody } = require('../validators/scoreValidator');

const router = express.Router();

router.post('/', validateSaveScoreBody, saveScore);
router.get('/leaderboard/top-10', getTopLeaderboard);

module.exports = router;
