const express = require('express');
const {
  createRoom,
  joinRoom,
  advanceTurn,
  getRoomState
} = require('../controllers/roomController');

const router = express.Router();

router.post('/', createRoom);
router.post('/:roomId/join', joinRoom);
router.post('/:roomId/turn', advanceTurn);
router.get('/:roomId', getRoomState);

module.exports = router;
