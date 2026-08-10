const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function main() {
  await prisma.istoricStatus.deleteMany();
  await prisma.itemComanda.deleteMany();
  await prisma.comanda.deleteMany();
  await prisma.vizita.deleteMany();
  await prisma.produs.deleteMany();
  await prisma.categorie.deleteMany();
  await prisma.masa.deleteMany();
  await prisma.utilizator.deleteMany();

  const categorii = await Promise.all([
    prisma.categorie.create({ data: { nume: 'Aperitive', ordine: 1 } }),
    prisma.categorie.create({ data: { nume: 'Ciorbe și supe', ordine: 2 } }),
    prisma.categorie.create({ data: { nume: 'Feluri principale', ordine: 3 } }),
    prisma.categorie.create({ data: { nume: 'Paste și rizoto', ordine: 4 } }),
    prisma.categorie.create({ data: { nume: 'Pizza', ordine: 5 } }),
    prisma.categorie.create({ data: { nume: 'Deserturi', ordine: 6 } }),
    prisma.categorie.create({ data: { nume: 'Băuturi', ordine: 7 } }),
  ]);

  const [aperitive, ciorbe, principale, paste, pizza, deserturi, bauturi] = categorii;

  const produse = await Promise.all([
    prisma.produs.create({
      data: {
        categorieId: aperitive.id,
        nume: 'Tartar de vită',
        descriere: 'Vită tocată proaspăt, capere, muștar de Dijon, gălbenuș de ou',
        pret: 38.0,
        ingrediente: 'vită, capere, muștar, ou, ceapă roșie',
        alergeni: 'ouă',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: aperitive.id,
        nume: 'Bruschete cu roșii și busuioc',
        descriere: 'Pâine la grătar, roșii cherry, busuioc proaspăt, ulei de măsline',
        pret: 22.0,
        ingrediente: 'pâine, roșii, busuioc, usturoi, ulei de măsline',
        alergeni: 'gluten',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: ciorbe.id,
        nume: 'Ciorbă de burtă',
        descriere: 'Ciorbă tradițională cu smântână, usturoi și ardei iute',
        pret: 28.0,
        ingrediente: 'burtă de vită, smântână, ouă, usturoi, oțet',
        alergeni: 'lactoză, ouă',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: ciorbe.id,
        nume: 'Supă cremă de ciuperci',
        descriere: 'Cremă fină de ciuperci cu smântână și crutoane',
        pret: 24.0,
        ingrediente: 'ciuperci, smântână, unt, crutoane',
        alergeni: 'lactoză, gluten',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: principale.id,
        nume: 'Mușchi de vită la grătar',
        descriere: 'Mușchi file la grătar, sos de vin roșu, cartofi gratinați',
        pret: 79.0,
        ingrediente: 'vită, cartofi, unt, vin roșu',
        alergeni: 'lactoză',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: principale.id,
        nume: 'Piept de pui cu sos de ciuperci',
        descriere: 'Piept de pui la grătar cu sos cremos de ciuperci și piure',
        pret: 46.0,
        ingrediente: 'pui, ciuperci, smântână, cartofi',
        alergeni: 'lactoză',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: principale.id,
        nume: 'Somon la grătar cu legume',
        descriere: 'File de somon, legume de sezon la grătar, sos de lămâie',
        pret: 68.0,
        ingrediente: 'somon, dovlecel, ardei, lămâie',
        alergeni: 'pește',
        disponibil: false,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: paste.id,
        nume: 'Paste carbonara',
        descriere: 'Paste cu bacon, gălbenuș de ou, parmezan și piper negru',
        pret: 39.0,
        ingrediente: 'paste, bacon, ou, parmezan',
        alergeni: 'gluten, ouă, lactoză',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: paste.id,
        nume: 'Rizoto cu ciuperci porcini',
        descriere: 'Orez arborio, ciuperci porcini, parmezan, unt',
        pret: 44.0,
        ingrediente: 'orez, ciuperci porcini, parmezan, unt',
        alergeni: 'lactoză',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: pizza.id,
        nume: 'Pizza Margherita',
        descriere: 'Sos de roșii, mozzarella, busuioc proaspăt',
        pret: 34.0,
        ingrediente: 'aluat, roșii, mozzarella, busuioc',
        alergeni: 'gluten, lactoză',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: pizza.id,
        nume: 'Pizza Quattro Formaggi',
        descriere: 'Mozzarella, gorgonzola, parmezan, cașcaval afumat',
        pret: 42.0,
        ingrediente: 'aluat, mozzarella, gorgonzola, parmezan, cașcaval',
        alergeni: 'gluten, lactoză',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: deserturi.id,
        nume: 'Tiramisu',
        descriere: 'Mascarpone, cafea espresso, cacao, pișcoturi',
        pret: 26.0,
        ingrediente: 'mascarpone, cafea, cacao, pișcoturi, ouă',
        alergeni: 'gluten, lactoză, ouă',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: deserturi.id,
        nume: 'Papanași cu smântână și dulceață',
        descriere: 'Papanași pufoși, smântână proaspătă, dulceață de afine',
        pret: 24.0,
        ingrediente: 'brânză de vaci, făină, ouă, smântână, dulceață',
        alergeni: 'gluten, lactoză, ouă',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: bauturi.id,
        nume: 'Apă minerală 0.5L',
        descriere: 'Carbogazoasă sau plată',
        pret: 9.0,
        ingrediente: 'apă',
        alergeni: '',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: bauturi.id,
        nume: 'Limonadă de casă',
        descriere: 'Lămâie proaspătă, mentă, sirop de zahăr',
        pret: 14.0,
        ingrediente: 'lămâie, mentă, zahăr, apă',
        alergeni: '',
        disponibil: true,
      },
    }),
    prisma.produs.create({
      data: {
        categorieId: bauturi.id,
        nume: 'Vin roșu (pahar 150ml)',
        descriere: 'Fetească neagră, sec',
        pret: 18.0,
        ingrediente: 'vin',
        alergeni: 'sulfiți',
        disponibil: true,
      },
    }),
  ]);

  const mese = await Promise.all(
    Array.from({ length: 10 }, (_, i) =>
      prisma.masa.create({
        data: {
          numar: String(i + 1),
          tokenQr: crypto.randomUUID(),
        },
      })
    )
  );

  const parolaHash = await bcrypt.hash('admin123', 10);
  await prisma.utilizator.create({
    data: {
      email: 'admin@restaurant.ro',
      parolaHash,
      rol: 'admin',
    },
  });

  const masaTrei = mese[2];
  const vizita = await prisma.vizita.create({
    data: {
      masaId: masaTrei.id,
      status: 'ACTIVA',
    },
  });

  const musciDeVita = produse[4];
  const apaMinerala = produse[13];

  const comanda = await prisma.comanda.create({
    data: {
      vizitaId: vizita.id,
      status: 'IN_PREPARARE',
      total: 79.0 + 2 * 9.0,
    },
  });

  await prisma.itemComanda.createMany({
    data: [
      { comandaId: comanda.id, produsId: musciDeVita.id, cantitate: 1, pretUnitar: 79.0 },
      { comandaId: comanda.id, produsId: apaMinerala.id, cantitate: 2, pretUnitar: 9.0 },
    ],
  });

  await prisma.istoricStatus.createMany({
    data: [
      {
        comandaId: comanda.id,
        statusVechi: null,
        statusNou: 'IN_ASTEPTARE',
        schimbatLa: new Date(Date.now() - 10 * 60000),
      },
      {
        comandaId: comanda.id,
        statusVechi: 'IN_ASTEPTARE',
        statusNou: 'IN_PREPARARE',
        schimbatLa: new Date(Date.now() - 3 * 60000),
      },
    ],
  });

  console.log('Seed complet: ' + produse.length + ' produse, ' + mese.length + ' mese.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
