const prisma = require('../../lib/prisma');

async function listeaza(req, res) {
  const categorii = await prisma.categorie.findMany({
    orderBy: { ordine: 'asc' },
    include: { produse: { orderBy: { nume: 'asc' } } },
  });
  res.json(categorii);
}

async function creeaza(req, res) {
  const { nume, ordine } = req.body;

  if (!nume) {
    return res.status(400).json({ eroare: 'Numele categoriei este obligatoriu' });
  }

  const categorie = await prisma.categorie.create({ data: { nume, numeEn: req.body.numeEn || null, ordine: ordine ?? 0 } });
  res.status(201).json(categorie);
}

async function actualizeaza(req, res) {
  const id = Number(req.params.id);
  const { nume, ordine } = req.body;

  const categorie = await prisma.categorie.update({
    where: { id },
    data: { ...(nume !== undefined && { nume }), ...(req.body.numeEn !== undefined && { numeEn: req.body.numeEn || null }), ...(ordine !== undefined && { ordine }) },
  });
  res.json(categorie);
}

async function sterge(req, res) {
  const id = Number(req.params.id);

  const numarProduse = await prisma.produs.count({ where: { categorieId: id } });
  if (numarProduse > 0) {
    return res
      .status(409)
      .json({ eroare: 'Mută sau șterge produsele din categorie înainte de a o elimina' });
  }

  await prisma.categorie.delete({ where: { id } });
  res.status(204).send();
}

module.exports = { listeaza, creeaza, actualizeaza, sterge };
