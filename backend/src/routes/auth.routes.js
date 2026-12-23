const express = require('express');
const { login } = require('../controllers/auth.controller');
const asyncHandler = require('../utils/asyncHandler');

const limita = require('../middleware/limita.middleware');

const router = express.Router();

router.post('/login', limita(), asyncHandler(login));

module.exports = router;
