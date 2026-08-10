const prisma = require('../lib/prisma');

async function cereNota(req, res) {
  const id = Number(req.params.id);

  const vizita = await prisma.vizita.findUnique({ where: { id } });

  if (!vizita) {
    return res.status(404).json({ eroare: 'Vizită inexistentă' });
  }

  if (vizita.status === 'INCHISA') {
    return res.status(409).json({ eroare: 'Vizita este deja încheiată' });
  }

  const vizitaActualizata = await prisma.vizita.update({
    where: { id },
    data: {
      status: 'NOTA_CERUTA',
      notaCerutaLa: vizita.notaCerutaLa || new Date(),
    },
  });

  res.json(vizitaActualizata);
}

async function obtineNota(req, res) {
  const id = Number(req.params.id);

  const vizita = await prisma.vizita.findUnique({
    where: { id },
    include: {
      comenzi: {
        where: { status: { not: 'ANULATA' } },
        include: { itemi: { include: { produs: true } } },
      },
    },
  });

  if (!vizita) {
    return res.status(404).json({ eroare: 'Vizită inexistentă' });
  }

  const totalGeneral = vizita.comenzi.reduce((sum, c) => sum + Number(c.total), 0);

  res.json({
    vizita: {
      id: vizita.id,
      status: vizita.status,
      notaCerutaLa: vizita.notaCerutaLa,
    },
    comenzi: vizita.comenzi,
    totalGeneral,
  });
}

async function plateste(req, res) {
  const id = Number(req.params.id);
  const { metodaPlata } = req.body;

  const vizita = await prisma.vizita.findUnique({ where: { id } });

  if (!vizita) {
    return res.status(404).json({ eroare: 'Vizită inexistentă' });
  }

  if (vizita.status !== 'NOTA_CERUTA') {
    return res.status(409).json({ eroare: 'Nota trebuie cerută înainte de plată' });
  }

  const vizitaActualizata = await prisma.vizita.update({
    where: { id },
    data: {
      status: 'INCHISA',
      sfarsitLa: new Date(),
      metodaPlata: metodaPlata || 'simulat',
    },
  });

  res.json(vizitaActualizata);
}

async function inchideManual(req, res) {
  const id = Number(req.params.id);

  const vizita = await prisma.vizita.findUnique({ where: { id } });

  if (!vizita) {
    return res.status(404).json({ eroare: 'Vizită inexistentă' });
  }

  if (vizita.status === 'INCHISA') {
    return res.status(409).json({ eroare: 'Vizita este deja închisă' });
  }

  const comenziNeservite = await prisma.comanda.count({
    where: { vizitaId: id, status: { in: ['IN_ASTEPTARE', 'IN_PREPARARE', 'GATA'] } },
  });

  if (comenziNeservite > 0) {
    return res.status(409).json({
      eroare: 'Există comenzi neservite pentru această masă; marchează-le servite sau anulate înainte de a închide vizita',
    });
  }

  const vizitaActualizata = await prisma.vizita.update({
    where: { id },
    data: {
      status: 'INCHISA',
      sfarsitLa: new Date(),
      metodaPlata: vizita.metodaPlata || 'manual',
    },
  });

  res.json(vizitaActualizata);
}

module.exports = { cereNota, obtineNota, plateste, inchideManual };
