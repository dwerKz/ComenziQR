// Limitare simplă în memorie (suficientă pentru un singur proces)
module.exports = function limita({ max = 10, fereastraMs = 15 * 60 * 1000 } = {}) {
  const incercari = new Map();
  return (req, res, next) => {
    const acum = Date.now();
    let e = incercari.get(req.ip);
    if (!e || acum > e.pana) incercari.set(req.ip, (e = { n: 0, pana: acum + fereastraMs }));
    if (++e.n > max) return res.status(429).json({ eroare: 'Prea multe încercări. Revino mai târziu.' });
    next();
  };
};
