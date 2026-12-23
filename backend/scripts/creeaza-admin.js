const bcrypt = require('bcryptjs');
const prisma = require('../src/lib/prisma');

async function main() {
  const [, , email, parola, rol = 'admin'] = process.argv;

  if (!email || !parola || !['admin', 'ospatar', 'bucatar'].includes(rol)) {
    console.log('Folosire: npm run admin:creeaza -- email@exemplu.ro parolaTa [admin|ospatar|bucatar]');
    process.exit(1);
  }

  const parolaHash = await bcrypt.hash(parola, 10);

  const utilizator = await prisma.utilizator.upsert({
    where: { email },
    update: { parolaHash, rol },
    create: { email, parolaHash, rol },
  });

  console.log('Cont ' + rol + ' gata: ' + utilizator.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
