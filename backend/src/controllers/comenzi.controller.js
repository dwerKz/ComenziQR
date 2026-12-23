const pretCurent = require('../utils/oferta');
const prisma = require('../lib/prisma');

const TRANZITII_VALIDE = {
  IN_ASTEPTARE: ['IN_PREPARARE', 'ANULATA'],
  IN_PREPARARE: ['GATA', 'ANULATA'],
  GATA: ['SERVITA'],
  SERVITA: [],
  ANULATA: [],
};

async function creeazaComanda(req, res) {
  const { vizitaId, itemi } = req.body;
  const numeClient = String(req.body.numeClient || '').trim().slice(0, 40) || null;

  if (!Number.isInteger(vizitaId) || !Array.isArray(itemi) || itemi.length === 0 || itemi.length > 50 || !itemi.every(Boolean)) {
    return res.status(400).json({ eroare: 'Cerere invalidă' });
  }

  const vizita = await prisma.vizita.findUnique({ where: { id: vizitaId } });

  if (!vizita || vizita.status === 'INCHISA') {
    return res.status(404).json({ eroare: 'Vizită inexistentă sau închisă' });
  }

  const produsIds = itemi.map((item) => item.produsId);
  const produse = await prisma.produs.findMany({ where: { id: { in: produsIds } } });
  const produsePeId = new Map(produse.map((produs) => [produs.id, produs]));

  let total = 0;
  const itemiDeCreat = [];

  for (const item of itemi) {
    const produs = produsePeId.get(item.produsId);
    const cantitate = Number(item.cantitate);

    if (!produs) {
      return res.status(400).json({ eroare: 'Produs inexistent: ' + item.produsId });
    }
    if (!produs.disponibil) {
      return res.status(409).json({ eroare: 'Produsul "' + produs.nume + '" nu mai este disponibil' });
    }
    if (!Number.isInteger(cantitate) || cantitate < 1 || cantitate > 50) {
      return res.status(400).json({ eroare: 'Cantitate invalidă pentru ' + produs.nume });
    }

    const pretUnitar = pretCurent(produs);
    total += pretUnitar * cantitate;
    itemiDeCreat.push({ produsId: produs.id, cantitate, pretUnitar, observatii: String(item.observatii || '').trim().slice(0, 140) || null });
  }

  const comanda = await prisma.comanda.create({
    data: {
      vizitaId,
      numeClient,
      status: 'IN_ASTEPTARE',
      total,
      itemi: { create: itemiDeCreat },
      istoric: { create: { statusVechi: null, statusNou: 'IN_ASTEPTARE' } },
    },
    include: { itemi: { include: { produs: true } } },
  });

  // O comandă nouă anulează cererea de notă
  if (vizita.status === 'NOTA_CERUTA') {
    await prisma.vizita.update({ where: { id: vizitaId }, data: { status: 'ACTIVA', notaCerutaLa: null, metodaPlata: null } });
  }

  res.status(201).json(comanda);
}

async function obtineComanda(req, res) {
  const id = Number(req.params.id);

  const comanda = await prisma.comanda.findUnique({
    where: { id },
    include: { itemi: { include: { produs: true } } },
  });

  if (!comanda || comanda.vizitaId !== req.vizitaId) {
    return res.status(404).json({ eroare: 'Comandă inexistentă' });
  }

  res.json(comanda);
}

async function listeazaComenziVizita(req, res) {
  const vizitaId = Number(req.params.vizitaId);

  const comenzi = await prisma.comanda.findMany({
    where: { vizitaId },
    include: { itemi: { include: { produs: true } } },
    orderBy: { creatLa: 'asc' },
  });

  res.json(comenzi);
}

async function listeazaActive(req, res) {
  const comenzi = await prisma.comanda.findMany({
    where: { status: { in: ['IN_ASTEPTARE', 'IN_PREPARARE', 'GATA'] } },
    include: {
      itemi: { include: { produs: true } },
      vizita: { include: { masa: true } },
    },
    orderBy: { creatLa: 'asc' },
  });

  res.json(comenzi);
}

async function actualizeazaStatus(req, res) {
  const id = Number(req.params.id);
  const { status } = req.body;

  const comanda = await prisma.comanda.findUnique({ where: { id }, include: { vizita: true } });

  if (!comanda) {
    return res.status(404).json({ eroare: 'Comandă inexistentă' });
  }

  const tranzitiiPermise = TRANZITII_VALIDE[comanda.status] || [];

  if (!tranzitiiPermise.includes(status)) {
    return res.status(409).json({
      eroare: 'Tranziție invalidă din ' + comanda.status + ' în ' + status,
    });
  }

  if (status === 'IN_PREPARARE' && comanda.vizita?.confirmata === false) {
    return res.status(409).json({ eroare: 'Ospătarul trebuie să confirme întâi masa' });
  }

  const comandaActualizata = await prisma.comanda.update({
    where: { id },
    data: {
      status,
      istoric: { create: { statusVechi: comanda.status, statusNou: status } },
    },
  });

  res.json(comandaActualizata);
}

module.exports = {
  creeazaComanda,
  obtineComanda,
  listeazaComenziVizita,
  listeazaActive,
  actualizeazaStatus,
};
