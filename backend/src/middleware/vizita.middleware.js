const jwt = require('jsonwebtoken');

// Secret separat: un token de vizită nu trebuie să treacă niciodată drept token de admin
const secret = () => process.env.JWT_SECRET + ':vizita';

const semneazaVizita = (vizitaId) => jwt.sign({ vizitaId }, secret(), { expiresIn: '12h' });

function verificaVizita(req, res, next) {
  try {
    req.vizitaId = jwt.verify(req.headers['x-vizita-token'], secret()).vizitaId;
    next();
  } catch {
    res.status(401).json({ eroare: 'Sesiune expirată. Scanează din nou codul QR.' });
  }
}

const doarVizitaProprie = (citeste) => (req, res, next) =>
  Number(citeste(req)) === req.vizitaId
    ? next()
    : res.status(403).json({ eroare: 'Nu ai acces la această masă' });

module.exports = { semneazaVizita, verificaVizita, doarVizitaProprie };
