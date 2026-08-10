const prisma = require('../../lib/prisma');

async function creeaza(req, res) {
  const { categorieId, nume, descriere, pret, ingrediente, alergeni, imagineUrl, disponibil } =
    req.body;

  if (!categorieId || !nume || pret == null) {
    return res.status(400).json({ eroare: 'Categorie, nume și preț sunt obligatorii' });
  }

  const produs = await prisma.produs.create({
    data: {
      categorieId: Number(categorieId),
      nume,
      descriere,
      pret,
      ingrediente,
      alergeni,
      imagineUrl,
      disponibil: disponibil ?? true,
    },
  });

  res.status(201).json(produs);
}

async function actualizeaza(req, res) {
  const id = Number(req.params.id);
  const { categorieId, nume, descriere, pret, ingrediente, alergeni, imagineUrl, disponibil } =
    req.body;

  const produs = await prisma.produs.update({
    where: { id },
    data: {
      ...(categorieId !== undefined && { categorieId: Number(categorieId) }),
      ...(nume !== undefined && { nume }),
      ...(descriere !== undefined && { descriere }),
      ...(pret !== undefined && { pret }),
      ...(ingrediente !== undefined && { ingrediente }),
      ...(alergeni !== undefined && { alergeni }),
      ...(imagineUrl !== undefined && { imagineUrl }),
      ...(disponibil !== undefined && { disponibil }),
    },
  });

  res.json(produs);
}

async function sterge(req, res) {
  const id = Number(req.params.id);

  const numarComenzi = await prisma.itemComanda.count({ where: { produsId: id } });
  if (numarComenzi > 0) {
    return res.status(409).json({
      eroare: 'Produsul apare în comenzi existente; dezactivează-l în loc să îl ștergi',
    });
  }

  await prisma.produs.delete({ where: { id } });
  res.status(204).send();
}

module.exports = { creeaza, actualizeaza, sterge };
