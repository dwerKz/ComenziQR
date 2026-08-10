const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');

async function login(req, res) {
  const { email, parola } = req.body;

  if (!email || !parola) {
    return res.status(400).json({ eroare: 'Email și parolă necesare' });
  }

  const utilizator = await prisma.utilizator.findUnique({ where: { email } });

  if (!utilizator || !(await bcrypt.compare(parola, utilizator.parolaHash))) {
    return res.status(401).json({ eroare: 'Email sau parolă incorectă' });
  }

  const token = jwt.sign(
    { id: utilizator.id, email: utilizator.email, rol: utilizator.rol },
    process.env.JWT_SECRET,
    { expiresIn: '8h' }
  );

  res.json({ token, utilizator: { id: utilizator.id, email: utilizator.email, rol: utilizator.rol } });
}

module.exports = { login };
