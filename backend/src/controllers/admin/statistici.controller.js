const prisma = require('../../lib/prisma');

module.exports = async function statistici(req, res) {
  const comenzi = await prisma.comanda.findMany({
    where: { creatLa: { gte: new Date(Date.now() - 30 * 864e5) }, status: { not: 'ANULATA' } },
    include: { itemi: { include: { produs: true } } },
  });
  const note = await prisma.evaluare.groupBy({ by: ['produsId'], _avg: { nota: true } });
  const produse = new Map();
  const zile = new Map();
  for (const c of comenzi) {
    const zi = c.creatLa.toLocaleDateString('sv-SE', { timeZone: 'Europe/Bucharest' });
    zile.set(zi, (zile.get(zi) || 0) + Number(c.total));
    for (const i of c.itemi) {
      const p = produse.get(i.produsId) || {
        nume: i.produs.nume,
        cantitate: 0,
        nota: note.find((n) => n.produsId === i.produsId)?._avg.nota ?? null,
      };
      p.cantitate += i.cantitate;
      produse.set(i.produsId, p);
    }
  }
  res.json({
    top: [...produse.values()].sort((a, b) => b.cantitate - a.cantitate).slice(0, 10),
    zile: [...zile].sort().reverse().slice(0, 7).map(([zi, valoare]) => ({ zi, valoare })),
  });
};
