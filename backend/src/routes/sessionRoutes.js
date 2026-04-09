const express = require('express');
const { createPlayerSession } = require('../controllers/sessionController');
const { validateCreateSessionBody } = require('../validators/scoreValidator');

const router = express.Router();

router.post('/', validateCreateSessionBody, createPlayerSession);

module.exports = router;
