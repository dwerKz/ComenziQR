const express = require('express');
const {
  creeazaComanda,
  obtineComanda,
  listeazaComenziVizita,
} = require('../controllers/comenzi.controller');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.post('/', asyncHandler(creeazaComanda));
router.get('/vizita/:vizitaId', asyncHandler(listeazaComenziVizita));
router.get('/:id', asyncHandler(obtineComanda));

module.exports = router;
