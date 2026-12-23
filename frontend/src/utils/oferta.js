// Prețul afișat; serverul îl recalculează la comandă
export function cuOferta(p) {
  const ora = new Date().getHours();
  const activ = p.pretOferta != null && ora >= p.ofertaDeLa && ora < p.ofertaPanaLa;
  return activ ? { ...p, pret: p.pretOferta, pretIntreg: p.pretIntreg ?? p.pret } : p;
}
