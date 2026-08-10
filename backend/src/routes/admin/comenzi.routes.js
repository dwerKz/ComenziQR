const express = require('express');
const { listeazaActive, actualizeazaStatus } = require('../../controllers/comenzi.controller');
const asyncHandler = require('../../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(listeazaActive));
router.patch('/:id/status', asyncHandler(actualizeazaStatus));

module.exports = router;
