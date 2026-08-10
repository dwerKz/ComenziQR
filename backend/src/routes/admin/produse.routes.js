const express = require('express');
const { creeaza, actualizeaza, sterge } = require('../../controllers/admin/produse.controller');
const asyncHandler = require('../../utils/asyncHandler');

const router = express.Router();

router.post('/', asyncHandler(creeaza));
router.patch('/:id', asyncHandler(actualizeaza));
router.delete('/:id', asyncHandler(sterge));

module.exports = router;
