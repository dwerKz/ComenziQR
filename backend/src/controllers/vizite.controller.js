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
      metodaPlata: vizita.metodaPlata,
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

  const neservite = await prisma.comanda.count({
    where: { vizitaId: id, status: { in: ['IN_ASTEPTARE', 'IN_PREPARARE', 'GATA'] } },
  });
  if (neservite > 0) {
    return res.status(409).json({ eroare: 'Poți plăti după ce toate comenzile au fost servite' });
  }

  // Numerarul îl confirmă ospătarul, din admin
  if (metodaPlata === 'numerar') {
    return res.json(await prisma.vizita.update({ where: { id }, data: { metodaPlata } }));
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

module.exports.cheamaOspatar = async (req, res) => {
  const id = Number(req.params.id);
  const vizita = await prisma.vizita.findUnique({ where: { id } });
  if (!vizita || vizita.status === 'INCHISA') return res.status(404).json({ eroare: 'Vizită inexistentă sau închisă' });
  await prisma.vizita.update({ where: { id }, data: { chematLa: new Date() } });
  res.json({ ok: true });
};

module.exports.preluat = async (req, res) => {
  await prisma.vizita.update({ where: { id: Number(req.params.id) }, data: { chematLa: null } });
  res.json({ ok: true });
};

module.exports.evalueaza = async (req, res) => {
  const vizitaId = Number(req.params.id);
  const produsId = Number(req.body.produsId);
  const nota = Number(req.body.nota);
  const valid = Number.isInteger(produsId) && Number.isInteger(nota) && nota >= 1 && nota <= 5;
  if (!valid || !(await prisma.itemComanda.findFirst({ where: { produsId, comanda: { vizitaId, status: 'SERVITA' } } }))) {
    return res.status(400).json({ eroare: 'Poți nota doar ce ai primit' });
  }
  await prisma.evaluare.upsert({
    where: { vizitaId_produsId: { vizitaId, produsId } },
    update: { nota },
    create: { vizitaId, produsId, nota },
  });
  res.json({ ok: true });
};
