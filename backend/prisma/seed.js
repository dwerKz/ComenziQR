const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const prisma = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === 'production') throw new Error('Seed-ul șterge toate datele: nu în producție');
  const parolaAdmin = process.env.ADMIN_PAROLA || crypto.randomBytes(9).toString('base64url');
  await prisma.evaluare.deleteMany();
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

  const parolaHash = await bcrypt.hash(parolaAdmin, 10);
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

  // Istoric sintetic, doar pentru demo (recomandări și timp estimat)
  const perechi = [[9, 14], [10, 15], [4, 15], [7, 11], [2, 13]];
  for (let i = 0; i < 40; i++) {
    const ales = perechi[i % perechi.length].map((n) => produse[n]);
    const creatLa = new Date(Date.now() - (i + 1) * 3600000);
    await prisma.vizita.create({
      data: {
        masaId: mese[i % 10].id,
        status: 'INCHISA',
        inceputLa: creatLa,
        sfarsitLa: creatLa,
        comenzi: {
          create: {
            status: 'SERVITA',
            creatLa,
            total: Number(ales[0].pret) + Number(ales[1].pret),
            itemi: { create: ales.map((p) => ({ produsId: p.id, cantitate: 1, pretUnitar: p.pret })) },
            istoric: { create: { statusNou: 'GATA', schimbatLa: new Date(creatLa.getTime() + (10 + (i % 9)) * 60000) } },
          },
        },
      },
    });
  }

  // Traduceri pentru demo
  const EN = {
    Aperitive: 'Starters', 'Ciorbe și supe': 'Soups', 'Feluri principale': 'Mains', 'Paste și rizoto': 'Pasta and risotto',
    Deserturi: 'Desserts', 'Băuturi': 'Drinks', 'Tartar de vită': 'Beef tartare', 'Bruschete cu roșii și busuioc': 'Tomato and basil bruschetta',
    'Ciorbă de burtă': 'Tripe soup', 'Supă cremă de ciuperci': 'Cream of mushroom soup', 'Mușchi de vită la grătar': 'Grilled beef tenderloin',
    'Piept de pui cu sos de ciuperci': 'Chicken breast with mushroom sauce', 'Somon la grătar cu legume': 'Grilled salmon with vegetables',
    'Paste carbonara': 'Pasta carbonara', 'Rizoto cu ciuperci porcini': 'Porcini risotto', 'Papanași cu smântână și dulceață': 'Papanași with sour cream and jam',
    'Apă minerală 0.5L': 'Mineral water 0.5L', 'Limonadă de casă': 'Homemade lemonade', 'Vin roșu (pahar 150ml)': 'Red wine (150ml glass)',
  };
  const ALERGENI = { gluten: 'gluten', 'lactoză': 'dairy', lapte: 'milk', 'ouă': 'eggs', 'pește': 'fish', 'țelină': 'celery', 'muștar': 'mustard', 'sulfiți': 'sulphites' };
  for (const [nume, numeEn] of Object.entries(EN)) {
    await prisma.categorie.updateMany({ where: { nume }, data: { numeEn } });
    await prisma.produs.updateMany({ where: { nume }, data: { numeEn } });
  }
  for (const p of await prisma.produs.findMany({ where: { alergeni: { not: null } } })) {
    const alergeniEn = p.alergeni.split(',').map((a) => ALERGENI[a.trim().toLowerCase()] || a.trim()).join(', ');
    await prisma.produs.update({ where: { id: p.id }, data: { alergeniEn } });
  }

  console.log('Admin: admin@restaurant.ro / ' + parolaAdmin);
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
