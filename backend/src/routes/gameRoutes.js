const express = require('express');
const {
  saveGameState,
  resumeLastSession,
  syncFinishedRoom
} = require('../controllers/gameController');

const router = express.Router();

router.post('/:roomId/save', saveGameState);
router.get('/resume/:playerName', resumeLastSession);
router.post('/sync-finished', syncFinishedRoom);

module.exports = router;
