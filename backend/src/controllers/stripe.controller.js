const prisma = require('../lib/prisma');

async function stripe(cale, corp) {
  const r = await fetch('https://api.stripe.com/v1/' + cale, {
    method: corp ? 'POST' : 'GET',
    headers: {
      Authorization: 'Bearer ' + process.env.STRIPE_SECRET_KEY,
      ...(corp && { 'Content-Type': 'application/x-www-form-urlencoded' }),
    },
    body: corp && new URLSearchParams(corp).toString(),
  });
  const date = await r.json();
  if (!r.ok) throw new Error(date.error?.message || 'Eroare Stripe');
  return date;
}

// Suma se calculează mereu pe server; 0 dacă mai e ceva de servit
async function deAchitat(vizitaId) {
  const neservite = await prisma.comanda.count({
    where: { vizitaId, status: { in: ['IN_ASTEPTARE', 'IN_PREPARARE', 'GATA'] } },
  });
  if (neservite) return 0;
  const comenzi = await prisma.comanda.findMany({ where: { vizitaId, status: { not: 'ANULATA' } } });
  return Math.round(comenzi.reduce((s, c) => s + Number(c.total), 0) * 100);
}

// Doar chei de test: proiect demo, fără bani reali
const configurat = () => (process.env.STRIPE_SECRET_KEY || '').startsWith('sk_test_');

async function porneste(req, res) {
  if (!configurat()) return res.status(503).json({ eroare: 'Plata online nu e configurată' });
  const id = Number(req.params.id);
  const bani = await deAchitat(id);
  const cale = String(req.body.cale || '');
  if (!bani || !cale.startsWith('/masa/')) return res.status(409).json({ eroare: 'Nota nu poate fi plătită acum' });
  const inapoi = (process.env.APP_URL || req.get('origin')) + cale;
  const sesiune = await stripe('checkout/sessions', {
    mode: 'payment',
    'line_items[0][quantity]': 1,
    'line_items[0][price_data][currency]': 'ron',
    'line_items[0][price_data][unit_amount]': bani,
    'line_items[0][price_data][product_data][name]': 'Nota de plată',
    'metadata[vizitaId]': id,
    success_url: inapoi + '&stripe={CHECKOUT_SESSION_ID}',
    cancel_url: inapoi,
  });
  res.json({ url: sesiune.url });
}

async function confirma(req, res) {
  if (!configurat()) return res.status(503).json({ eroare: 'Plata online nu e configurată' });
  const id = Number(req.params.id);
  const s = await stripe('checkout/sessions/' + encodeURIComponent(req.body.sesiune));
  const bani = await deAchitat(id);
  if (s.payment_status !== 'paid' || s.metadata?.vizitaId !== String(id) || !bani || s.amount_total !== bani) {
    return res.status(409).json({ eroare: 'Plata nu corespunde notei. Cheamă ospătarul.' });
  }
  await prisma.vizita.update({ where: { id }, data: { status: 'INCHISA', sfarsitLa: new Date(), metodaPlata: 'stripe-test' } });
  res.json({ ok: true });
}

module.exports = { porneste, confirma };
