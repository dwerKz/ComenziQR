const prisma = require('../lib/prisma');
const { semneazaVizita } = require('../middleware/vizita.middleware');

async function identificaMasa(req, res) {
  const id = Number(req.params.id);
  const { token } = req.query;

  if (!Number.isInteger(id) || !token) {
    return res.status(400).json({ eroare: 'Cerere invalidă' });
  }

  const masa = await prisma.masa.findUnique({ where: { id } });

  if (!masa || masa.tokenQr !== token) {
    return res.status(404).json({ eroare: 'Masă inexistentă sau token invalid' });
  }

  let vizita = await prisma.vizita.findFirst({
    where: { masaId: masa.id, status: { in: ['ACTIVA', 'NOTA_CERUTA'] } },
    orderBy: { inceputLa: 'desc' },
  });

  if (!vizita) {
    try {
      vizita = await prisma.vizita.create({ data: { masaId: masa.id, status: 'ACTIVA' } });
    } catch (e) {
      // Alt telefon a creat vizita între timp (index unic pe masa_id)
      if (e.code !== 'P2002') throw e;
      vizita = await prisma.vizita.findFirst({ where: { masaId: masa.id, status: { in: ['ACTIVA', 'NOTA_CERUTA'] } } });
    }
  }

  res.json({
    masa: { id: masa.id, numar: masa.numar },
    vizitaId: vizita.id,
    tokenVizita: semneazaVizita(vizita.id),
  });
}

module.exports = { identificaMasa };
