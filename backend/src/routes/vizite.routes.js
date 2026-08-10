const express = require('express');
const { cereNota, obtineNota, plateste } = require('../controllers/vizite.controller');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/:id/nota', asyncHandler(obtineNota));
router.patch('/:id/cere-nota', asyncHandler(cereNota));
router.post('/:id/plateste', asyncHandler(plateste));

module.exports = router;
