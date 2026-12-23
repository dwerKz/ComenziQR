const { test, after } = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');
process.env.JWT_SECRET = 'x'.repeat(40);

// Prisma fals: testele rulează fără bază de date
const fals = {
  masa: { findUnique: async () => ({ id: 1, numar: '1', tokenQr: 'qr' }) },
  vizita: {
    findFirst: async () => ({ id: 7 }),
    findUnique: async ({ where }) => ({ id: where.id, status: where.id === 8 ? 'ACTIVA' : 'NOTA_CERUTA' }),
    update: async ({ data }) => data,
  },
  comanda: { count: async () => 0, findUnique: async () => ({ id: 1, vizitaId: 99 }), create: async ({ data }) => data },
  produs: { findMany: async () => [{ id: 1, nume: 'Apă', pret: 9, disponibil: true }] },
  utilizator: { findUnique: async () => null },
};
const cale = require.resolve('../src/lib/prisma');
require.cache[cale] = { id: cale, filename: cale, loaded: true, exports: fals };
const server = require('../src/app').listen(0);
after(() => { server.close(); server.closeAllConnections(); });

const cere = (metoda, url, { body, ...headers } = {}) =>
  fetch(`http://127.0.0.1:${server.address().port}/api${url}`, {
    method: metoda,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body && JSON.stringify(body),
  });
const scaneaza = async () => ({ 'x-vizita-token': (await (await cere('GET', '/mese/1?token=qr')).json()).tokenVizita });
const comanda = (vizitaId, cantitate, extra) => ({ vizitaId, itemi: [{ produsId: 1, cantitate }], ...extra });

test('fără token nu poți plăti o notă', async () => {
  assert.equal((await cere('POST', '/vizite/7/plateste', { body: {} })).status, 401);
});
test('tokenul unei mese nu merge pe altă vizită', async () => {
  const t = await scaneaza();
  assert.equal((await cere('POST', '/vizite/12/plateste', { ...t, body: {} })).status, 403);
  assert.equal((await cere('POST', '/comenzi', { ...t, body: comanda(8, 1) })).status, 403);
  assert.equal((await cere('GET', '/comenzi/vizita/12', t)).status, 403);
  assert.equal((await cere('GET', '/comenzi/1', t)).status, 404);
});
test('după scanare îți poți plăti nota', async () => {
  assert.equal((await cere('POST', '/vizite/7/plateste', { ...(await scaneaza()), body: {} })).status, 200);
});
test('tokenul de vizită nu dă acces de admin', async () => {
  const { 'x-vizita-token': t } = await scaneaza();
  assert.equal((await cere('GET', '/admin/comenzi', { Authorization: 'Bearer ' + t })).status, 401);
});
test('cantitate limitată și numele clientului salvat', async () => {
  fals.vizita.findFirst = async () => ({ id: 8 });
  const t = await scaneaza();
  assert.equal((await cere('POST', '/comenzi', { ...t, body: comanda(8, 1000) })).status, 400);
  const r = await cere('POST', '/comenzi', { ...t, body: comanda(8, 2, { numeClient: '  Ana ' }) });
  assert.equal((await r.json()).numeClient, 'Ana');
});
test('upload SVG respins', async () => {
  const form = new FormData();
  form.append('imagine', new Blob(['<svg/>'], { type: 'image/svg+xml' }), 'a.svg');
  const r = await fetch(`http://127.0.0.1:${server.address().port}/api/admin/upload`, {
    method: 'POST', body: form,
    headers: { Authorization: 'Bearer ' + jwt.sign({ rol: 'admin' }, process.env.JWT_SECRET) },
  });
  assert.equal(r.status, 400);
});
test('login blocat după prea multe încercări', async () => {
  let r;
  for (let i = 0; i < 11; i++) r = await cere('POST', '/admin/auth/login', { body: { email: 'a@b.ro', parola: 'x' } });
  assert.equal(r.status, 429);
});
test('observația de pe produs se salvează', async () => {
  fals.vizita.findFirst = async () => ({ id: 8 });
  const t = await scaneaza();
  const body = { vizitaId: 8, itemi: [{ produsId: 1, cantitate: 1, observatii: ' fără gheață ' }] };
  const r = await cere('POST', '/comenzi', { ...t, body });
  assert.equal((await r.json()).itemi.create[0].observatii, 'fără gheață');
});
test('nu poți plăti cât timp mai e mâncare de servit', async () => {
  fals.vizita.findFirst = async () => ({ id: 7 });
  fals.comanda.count = async () => 1;
  assert.equal((await cere('POST', '/vizite/7/plateste', { ...(await scaneaza()), body: {} })).status, 409);
});
test('două scanări simultane ajung la aceeași vizită', async () => {
  let n = 0;
  fals.vizita.findFirst = async () => (n++ ? { id: 7 } : null);
  fals.vizita.create = async () => { throw Object.assign(new Error(), { code: 'P2002' }); };
  const r = await cere('GET', '/mese/1?token=qr');
  assert.equal((await r.json()).vizitaId, 7);
});
test('o comandă nouă anulează cererea de notă', async () => {
  fals.vizita.findFirst = async () => ({ id: 7 });
  let date;
  fals.vizita.update = async (a) => (date = a.data);
  const r = await cere('POST', '/comenzi', { ...(await scaneaza()), body: comanda(7, 1) });
  assert.equal(r.status, 201);
  assert.equal(date.status, 'ACTIVA');
});
test('preț negativ respins', async () => {
  const Authorization = 'Bearer ' + jwt.sign({ rol: 'admin' }, process.env.JWT_SECRET);
  const r = await cere('POST', '/admin/produse', { Authorization, body: { categorieId: 1, nume: 'x', pret: -1 } });
  assert.equal(r.status, 400);
});
test('numerarul nu închide masa: așteaptă ospătarul', async () => {
  fals.vizita.findFirst = async () => ({ id: 7 });
  fals.comanda.count = async () => 0;
  let date;
  fals.vizita.update = async (a) => (date = a.data);
  await cere('POST', '/vizite/7/plateste', { ...(await scaneaza()), body: { metodaPlata: 'numerar' } });
  assert.deepEqual(date, { metodaPlata: 'numerar' });
});
test('recomandările sunt ordonate după câte comenzi au în comun', async () => {
  fals.itemComanda = { findMany: async () => [[3, 1], [2, 1], [2, 2], [3, 3], [2, 4]].map(([produsId, comandaId]) => ({ produsId, comandaId })) };
  fals.produs.findMany = async () => [{ id: 3 }, { id: 2 }];
  assert.deepEqual(await (await cere('GET', '/meniu/1/recomandari')).json(), [{ id: 2 }, { id: 3 }]);
});
test('timpul estimat este mediana comenzilor recente', async () => {
  fals.istoricStatus = { findMany: async () => [8, 9, 10, 11, 90].map((m) => ({ schimbatLa: new Date(m * 60000), comanda: { creatLa: new Date(0) } })) };
  assert.deepEqual(await (await cere('GET', '/meniu/timp-estimat')).json(), { minute: 10 });
});
const cu = (rol) => ({ Authorization: 'Bearer ' + jwt.sign({ rol }, process.env.JWT_SECRET) });
test('bucătarul vede comenzile, dar nu mesele', async () => {
  fals.comanda.findMany = async () => [];
  assert.equal((await cere('GET', '/admin/comenzi', cu('bucatar'))).status, 200);
  assert.equal((await cere('GET', '/admin/mese', cu('bucatar'))).status, 403);
  assert.equal((await cere('GET', '/admin/statistici', cu('ospatar'))).status, 403);
});
test('clientul poate chema ospătarul', async () => {
  fals.vizita.findFirst = async () => ({ id: 7 });
  let date;
  fals.vizita.update = async (a) => (date = a.data);
  await cere('POST', '/vizite/7/cheama', { ...(await scaneaza()), body: {} });
  assert.ok(date?.chematLa instanceof Date);
});
test('statisticile adună produsele vândute și notele', async () => {
  fals.comanda.findMany = async () => [{ total: 20, creatLa: new Date(), itemi: [{ produsId: 1, cantitate: 2, produs: { nume: 'Apă' } }] }];
  fals.evaluare = { groupBy: async () => [{ produsId: 1, _avg: { nota: 4.5 } }] };
  const s = await (await cere('GET', '/admin/statistici', cu('admin'))).json();
  assert.deepEqual(s.top, [{ nume: 'Apă', cantitate: 2, nota: 4.5 }]);
  assert.equal(s.zile[0].valoare, 20);
});
test('poți nota doar ce ai primit', async () => {
  fals.evaluare.upsert = async () => ({});
  const t = await scaneaza();
  const noteaza = () => cere('POST', '/vizite/7/evaluari', { ...t, body: { produsId: 1, nota: 5 } });
  fals.itemComanda = { findFirst: async () => null };
  assert.equal((await noteaza()).status, 400);
  fals.itemComanda.findFirst = async () => ({ id: 1 });
  assert.equal((await noteaza()).status, 200);
});
test('în happy hour comanda folosește prețul redus', async () => {
  fals.vizita.findFirst = async () => ({ id: 8 });
  fals.produs.findMany = async () => [{ id: 1, nume: 'Apă', pret: 20, pretOferta: 12, ofertaDeLa: 0, ofertaPanaLa: 24, disponibil: true }];
  const r = await cere('POST', '/comenzi', { ...(await scaneaza()), body: comanda(8, 1) });
  assert.equal((await r.json()).itemi.create[0].pretUnitar, 12);
});
test('bucătăria nu începe până nu confirmă ospătarul masa', async () => {
  fals.comanda.findUnique = async () => ({ id: 1, status: 'IN_ASTEPTARE', vizita: { confirmata: false } });
  assert.equal((await cere('PATCH', '/admin/comenzi/1/status', { ...cu('bucatar'), body: { status: 'IN_PREPARARE' } })).status, 409);
});
test('modificările sunt anunțate live', async () => {
  const flux = (await cere('GET', '/evenimente')).body.getReader();
  await flux.read();
  fals.vizita.findFirst = async () => ({ id: 7 });
  await cere('POST', '/vizite/7/cheama', { ...(await scaneaza()), body: {} });
  assert.match(Buffer.from((await flux.read()).value).toString(), /data:/);
  await flux.cancel();
});
test('Stripe închide nota doar dacă suma plătită e corectă', async () => {
  process.env.STRIPE_SECRET_KEY = 'sk_test_x';
  const sesiune = { payment_status: 'paid', amount_total: 500, metadata: { vizitaId: '7' } };
  const real = global.fetch;
  global.fetch = (u, o) => (String(u).startsWith('https://api.stripe.com') ? Promise.resolve(new Response(JSON.stringify(sesiune))) : real(u, o));
  fals.vizita.findFirst = async () => ({ id: 7 });
  fals.comanda.count = async () => 0;
  fals.comanda.findMany = async () => [{ total: 9 }];
  const t = await scaneaza();
  const confirma = () => cere('POST', '/vizite/7/stripe/confirma', { ...t, body: { sesiune: 'cs_1' } });
  assert.equal((await confirma()).status, 409);
  sesiune.amount_total = 900;
  assert.equal((await confirma()).status, 200);
  global.fetch = real;
});
test('traducerea produsului se salvează', async () => {
  fals.produs.create = async ({ data }) => data;
  const r = await cere('POST', '/admin/produse', { ...cu('admin'), body: { categorieId: 1, nume: 'Apă', pret: 5, numeEn: 'Water' } });
  assert.equal((await r.json()).numeEn, 'Water');
});
