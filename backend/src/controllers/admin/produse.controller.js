const prisma = require('../../lib/prisma');

const pretInvalid = (pret) => pret !== undefined && !(Number(pret) > 0);
const EROARE_PRET = { eroare: 'Prețul trebuie să fie mai mare ca 0' };

// Happy hour: preț redus între două ore
const oferta = (b) => {
  if (b.pretOferta === undefined) return {};
  return Number(b.pretOferta) > 0
    ? { pretOferta: Number(b.pretOferta), ofertaDeLa: Number(b.ofertaDeLa) || 0, ofertaPanaLa: Number(b.ofertaPanaLa) || 24 }
    : { pretOferta: null, ofertaDeLa: null, ofertaPanaLa: null };
};

const engleza = (b) =>
  Object.fromEntries(
    ['numeEn', 'descriereEn', 'ingredienteEn', 'alergeniEn'].filter((k) => b[k] !== undefined).map((k) => [k, b[k] || null])
  );

async function creeaza(req, res) {
  const { categorieId, nume, descriere, pret, ingrediente, alergeni, imagineUrl, disponibil } =
    req.body;

  if (!categorieId || !nume || pret == null) {
    return res.status(400).json({ eroare: 'Categorie, nume și preț sunt obligatorii' });
  }

  if (pretInvalid(pret)) return res.status(400).json(EROARE_PRET);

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
      ...oferta(req.body),
      ...engleza(req.body),
    },
  });

  res.status(201).json(produs);
}

async function actualizeaza(req, res) {
  const id = Number(req.params.id);
  const { categorieId, nume, descriere, pret, ingrediente, alergeni, imagineUrl, disponibil } =
    req.body;

  if (pretInvalid(pret)) return res.status(400).json(EROARE_PRET);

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
      ...oferta(req.body),
      ...engleza(req.body),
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
