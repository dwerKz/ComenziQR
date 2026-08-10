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
