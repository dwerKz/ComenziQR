const express = require('express');
const { inchideManual } = require('../../controllers/vizite.controller');
const asyncHandler = require('../../utils/asyncHandler');

const router = express.Router();

router.patch('/:id/inchide', asyncHandler(inchideManual));

module.exports = router;
