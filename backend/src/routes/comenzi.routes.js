const express = require('express');
const {
  creeazaComanda,
  obtineComanda,
  listeazaComenziVizita,
} = require('../controllers/comenzi.controller');
const asyncHandler = require('../utils/asyncHandler');

const { verificaVizita, doarVizitaProprie } = require('../middleware/vizita.middleware');
const router = express.Router();

router.post('/', verificaVizita, doarVizitaProprie((req) => req.body.vizitaId), asyncHandler(creeazaComanda));
router.get('/vizita/:vizitaId', verificaVizita, doarVizitaProprie((req) => req.params.vizitaId), asyncHandler(listeazaComenziVizita));
router.get('/:id', verificaVizita, asyncHandler(obtineComanda));

module.exports = router;
