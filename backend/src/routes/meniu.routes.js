const express = require('express');
const { listeazaMeniu, recomandari, timpEstimat } = require('../controllers/meniu.controller');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(listeazaMeniu));
router.get('/timp-estimat', asyncHandler(timpEstimat));
router.get('/:id/recomandari', asyncHandler(recomandari));

module.exports = router;
