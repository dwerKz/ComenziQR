const bcrypt = require('bcryptjs');
const prisma = require('../src/lib/prisma');

async function main() {
  const [, , email, parola] = process.argv;

  if (!email || !parola) {
    console.log('Folosire: npm run admin:creeaza -- email@exemplu.ro parolaTa');
    process.exit(1);
  }

  const parolaHash = await bcrypt.hash(parola, 10);

  const utilizator = await prisma.utilizator.upsert({
    where: { email },
    update: { parolaHash },
    create: { email, parolaHash, rol: 'admin' },
  });

  console.log('Cont admin gata: ' + utilizator.email);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
