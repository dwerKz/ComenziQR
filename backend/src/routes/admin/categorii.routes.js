const express = require('express');
const {
  listeaza,
  creeaza,
  actualizeaza,
  sterge,
} = require('../../controllers/admin/categorii.controller');
const asyncHandler = require('../../utils/asyncHandler');

const router = express.Router();

router.get('/', asyncHandler(listeaza));
router.post('/', asyncHandler(creeaza));
router.patch('/:id', asyncHandler(actualizeaza));
router.delete('/:id', asyncHandler(sterge));

module.exports = router;
