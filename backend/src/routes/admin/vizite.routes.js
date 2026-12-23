const express = require('express');
const { inchideManual } = require('../../controllers/vizite.controller');
const asyncHandler = require('../../utils/asyncHandler');

const router = express.Router();

router.patch('/:id/inchide', asyncHandler(inchideManual));

router.post('/:id/preluat', asyncHandler(require('../../controllers/vizite.controller').preluat));

router.post('/:id/confirma', asyncHandler(async (req, res) => {
  await require('../../lib/prisma').vizita.update({ where: { id: Number(req.params.id) }, data: { confirmata: true } });
  res.json({ ok: true });
}));

module.exports = router;
