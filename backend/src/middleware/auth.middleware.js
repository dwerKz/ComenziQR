const jwt = require('jsonwebtoken');

function verificaAdmin(req, res, next) {
  const header = req.headers.authorization;
  const token = header && header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    return res.status(401).json({ eroare: 'Autentificare necesară' });
  }

  try {
    req.utilizator = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ eroare: 'Token invalid sau expirat' });
  }
}

const permite = (...roluri) => (req, res, next) =>
  roluri.includes(req.utilizator.rol) ? next() : res.status(403).json({ eroare: 'Contul tău nu are acces aici' });

module.exports = { verificaAdmin, permite };
