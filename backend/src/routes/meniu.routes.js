const express = require('express');
const { listeazaMeniu } = require('../controllers/meniu.controller');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(listeazaMeniu));

module.exports = router;
