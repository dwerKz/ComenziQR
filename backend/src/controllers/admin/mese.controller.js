const crypto = require('crypto');
const prisma = require('../../lib/prisma');

function comparaNumarMasa(a, b) {
  const numarA = Number(a.numar);
  const numarB = Number(b.numar);

  if (!Number.isNaN(numarA) && !Number.isNaN(numarB)) {
    return numarA - numarB;
  }

  return a.numar.localeCompare(b.numar);
}

async function listeaza(req, res) {
  const mese = await prisma.masa.findMany({
    include: {
      vizite: {
        where: { status: { in: ['ACTIVA', 'NOTA_CERUTA'] } },
        orderBy: { inceputLa: 'desc' },
        take: 1,
      },
    },
  });

  mese.sort(comparaNumarMasa);

  const rezultat = mese.map((masa) => ({
    id: masa.id,
    numar: masa.numar,
    tokenQr: masa.tokenQr,
    vizitaActiva: masa.vizite[0] || null,
  }));

  res.json(rezultat);
}

async function creeaza(req, res) {
  const { numar } = req.body;

  if (!numar) {
    return res.status(400).json({ eroare: 'Numărul mesei este obligatoriu' });
  }

  const masa = await prisma.masa.create({
    data: { numar: String(numar), tokenQr: crypto.randomUUID() },
  });

  res.status(201).json(masa);
}

async function actualizeaza(req, res) {
  const id = Number(req.params.id);
  const { numar } = req.body;

  if (!numar) {
    return res.status(400).json({ eroare: 'Numărul mesei este obligatoriu' });
  }

  const masa = await prisma.masa.update({
    where: { id },
    data: { numar: String(numar) },
  });

  res.json(masa);
}

async function regenereazaToken(req, res) {
  const id = Number(req.params.id);

  const masa = await prisma.masa.update({
    where: { id },
    data: { tokenQr: crypto.randomUUID() },
  });

  res.json(masa);
}

module.exports = { listeaza, creeaza, actualizeaza, regenereazaToken };
