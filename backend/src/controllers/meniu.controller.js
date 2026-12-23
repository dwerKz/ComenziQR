const prisma = require('../lib/prisma');

async function listeazaMeniu(req, res) {
  const categorii = await prisma.categorie.findMany({
    orderBy: { ordine: 'asc' },
    include: {
      produse: {
        orderBy: { nume: 'asc' },
      },
    },
  });

  res.json(categorii);
}

module.exports = { listeazaMeniu };

// Produsele comandate cel mai des în aceeași comandă (minimum de 2 ori)
async function recomandari(req, res) {
  const id = Number(req.params.id);
  const randuri = await prisma.itemComanda.findMany({
    where: { produsId: { not: id }, comanda: { status: { not: 'ANULATA' }, itemi: { some: { produsId: id } } } },
    select: { produsId: true, comandaId: true },
    orderBy: { id: 'desc' },
    take: 2000,
  });

  const comenzi = new Map();
  for (const r of randuri) comenzi.set(r.produsId, (comenzi.get(r.produsId) || new Set()).add(r.comandaId));
  const top = [...comenzi].filter(([, s]) => s.size >= 2).sort((a, b) => b[1].size - a[1].size).map(([p]) => p);

  const produse = await prisma.produs.findMany({ where: { id: { in: top }, disponibil: true } });
  res.json(top.map((p) => produse.find((x) => x.id === p)).filter(Boolean).slice(0, 3));
}

// Mediana timpului de la comandă până la „Gata”, pe ultimele 50 de comenzi
async function timpEstimat(req, res) {
  const gata = await prisma.istoricStatus.findMany({
    where: { statusNou: 'GATA' },
    orderBy: { schimbatLa: 'desc' },
    take: 50,
    include: { comanda: true },
  });
  const durate = gata.map((g) => (g.schimbatLa - g.comanda.creatLa) / 60000).sort((a, b) => a - b);
  res.json({ minute: durate.length >= 5 ? Math.round(durate[Math.floor(durate.length / 2)]) : null });
}

module.exports.recomandari = recomandari;
module.exports.timpEstimat = timpEstimat;
