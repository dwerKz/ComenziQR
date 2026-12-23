const oraBucuresti = () =>
  Number(new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Europe/Bucharest' }).format());

module.exports = function pretCurent(p, ora = oraBucuresti()) {
  const activ = p.pretOferta != null && ora >= p.ofertaDeLa && ora < p.ofertaPanaLa;
  return Number(activ ? p.pretOferta : p.pret);
};
