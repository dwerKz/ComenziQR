const express = require('express');
const { identificaMasa } = require('../controllers/mese.controller');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/:id', asyncHandler(identificaMasa));

module.exports = router;
