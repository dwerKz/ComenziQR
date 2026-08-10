const express = require('express');
const {
  listeaza,
  creeaza,
  actualizeaza,
  regenereazaToken,
} = require('../../controllers/admin/mese.controller');
const asyncHandler = require('../../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(listeaza));
router.post('/', asyncHandler(creeaza));
router.patch('/:id', asyncHandler(actualizeaza));
router.patch('/:id/regenereaza-token', asyncHandler(regenereazaToken));

module.exports = router;
