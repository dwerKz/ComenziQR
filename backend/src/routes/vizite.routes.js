const express = require('express');
const { cereNota, obtineNota, plateste } = require('../controllers/vizite.controller');
const asyncHandler = require('../utils/asyncHandler');

const { verificaVizita, doarVizitaProprie } = require('../middleware/vizita.middleware');
const router = express.Router();
const propria = [verificaVizita, doarVizitaProprie((req) => req.params.id)];

router.get('/:id/nota', propria, asyncHandler(obtineNota));
router.patch('/:id/cere-nota', propria, asyncHandler(cereNota));
router.post('/:id/plateste', propria, asyncHandler(plateste));

const { cheamaOspatar, evalueaza } = require('../controllers/vizite.controller');
router.post('/:id/cheama', propria, asyncHandler(cheamaOspatar));
router.post('/:id/evaluari', propria, asyncHandler(evalueaza));

const stripe = require('../controllers/stripe.controller');
router.post('/:id/stripe', propria, asyncHandler(stripe.porneste));
router.post('/:id/stripe/confirma', propria, asyncHandler(stripe.confirma));

module.exports = router;
