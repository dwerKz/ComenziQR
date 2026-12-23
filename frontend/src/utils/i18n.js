const EN = {
  'Vezi coșul': 'View cart',
  'Ospătar anunțat': 'Waiter notified',
  'Încearcă din nou': 'Try again',
  'Cheamă ospătarul': 'Call waiter',
  'În așteptare': 'Waiting',
  'În preparare': 'Being prepared',
  'Gata': 'Ready',
  'Servită': 'Served',
  'Nu am putut actualiza starea comenzilor.': 'Could not refresh your orders.',
  'Se încarcă comenzile...': 'Loading orders...',
  'Comenzile tale': 'Your orders',
  'Comanda #': 'Order #',
  'Ar trebui să fie gata în curând': 'Should be ready soon',
  'Gata în circa': 'Ready in about',
  'minute': 'minutes',
  'Comandă din nou': 'Order again',
  'Comandă anulată': 'Order cancelled',
  'Adaugă o comandă nouă': 'Add a new order',
  'Cere nota': 'Ask for the bill',
  'Plata a fost confirmată. Mulțumim!': 'Payment confirmed. Thank you!',
  '← Înapoi la meniu': '← Back to menu',
  'Coșul tău este gol.': 'Your cart is empty.',
  'Coșul tău': 'Your cart',
  'Elimină': 'Remove',
  'Se trimite...': 'Sending...',
  'Trimite comanda': 'Place order',
  'Cum a fost?': 'How was it?',
  'Nu am putut încărca meniul. Încearcă din nou.': 'Could not load the menu. Try again.',
  'Se încarcă meniul...': 'Loading menu...',
  'Meniul este momentan gol. Revino puțin mai târziu.': 'The menu is empty right now. Please check back later.',
  'Caută în meniu': 'Search the menu',
  'Niciun produs nu se potrivește.': 'No dishes match.',
  'Ascunde produsele cu': 'Hide dishes containing',
  'Pentru alergii, confirmă cu ospătarul.': 'If you have allergies, check with your waiter.',
  'Nu am putut încărca nota.': 'Could not load the bill.',
  'Nu am putut trimite cererea. Încearcă din nou.': 'Could not send the request. Try again.',
  'Plata a eșuat. Încearcă din nou sau cheamă un ospătar.': 'Payment failed. Try again or call a waiter.',
  'Se încarcă nota...': 'Loading the bill...',
  'Fără nume': 'No name',
  '← Înapoi': '← Back',
  'Nota ta': 'Your bill',
  'Total de plată': 'Amount due',
  'Total': 'Total',
  'Pe persoane': 'Per person',
  'Am anunțat restaurantul. Dacă mai comanzi ceva, cererea de notă se anulează. Poți plăti direct din aplicație (simulat) sau aștepta ospătarul.': 'We told the restaurant. Ordering more cancels the bill request. You can pay in the app (simulated) or wait for the waiter.',
  'Poți plăti după ce toate comenzile au fost servite.': 'You can pay once all orders are served.',
  'Plătește online (Stripe, test)': 'Pay online (Stripe, test)',
  'Plătește cu cardul (simulat)': 'Pay by card (simulated)',
  'Ospătarul vine să încaseze': 'The waiter is coming',
  'Plătesc numerar': 'Pay cash',
  'Masă achitată. Mulțumim pentru vizită!': 'Bill paid. Thank you for visiting!',
  'Indisponibil momentan': 'Currently unavailable',
  'Alergeni:': 'Allergens:',
  'Ingrediente:': 'Ingredients:',
  'Observații pentru bucătărie': 'Notes for the kitchen',
  'De exemplu: fără ceapă': 'For example: no onion',
  'Merge bine cu': 'Goes well with',
  'Adaugă în coș': 'Add to cart',
  'Adaugă în coș · ': 'Add to cart · ',
  'Adăugat în coș': 'Added to cart',
  'Acest produs nu este disponibil momentan.': 'This dish is not available right now.',
  'Scade cantitatea': 'Decrease quantity',
  'Crește cantitatea': 'Increase quantity',
  'Scanează codul QR de pe masă': 'Scan the QR code on your table',
  'Meniul și comanda sunt legate de masa la care stai. Deschide aplicația scanând codul QR aflat pe masă, nu direct din acest link.': 'The menu and your order are tied to your table. Open the app by scanning the QR code on the table, not from this link.',
  'Bine ai venit!': 'Welcome!',
  'Alege cum vrei să continui pentru a vedea meniul și a comanda.': 'Choose how to continue to see the menu and order.',
  'Continuă ca vizitator': 'Continue as guest',
  'Identifică-te cu numele tău': 'Use your name',
  'Numele tău': 'Your name',
  'Continuă': 'Continue',
  'Se identifică masa...': 'Finding your table...',
  'Masa': 'Table',
};

// Panoul de admin rămâne mereu în română
export const limba = () =>
  (!window.location.pathname.startsWith('/admin') && localStorage.getItem('limba')) || 'ro';

export const t = (s) => (limba() === 'en' && EN[s]) || s;

export function schimbaLimba() {
  localStorage.setItem('limba', limba() === 'en' ? 'ro' : 'en');
  sessionStorage.removeItem('alergeni');
  window.location.reload();
}

// Textele din meniu au variante *En; originalul se păstrează în *Ro
export function localizeaza(d) {
  if (Array.isArray(d)) return d.map(localizeaza);
  if (!d || typeof d !== 'object') return d;
  const o = Object.fromEntries(Object.entries(d).map(([k, v]) => [k, localizeaza(v)]));
  for (const c of ['nume', 'descriere', 'ingrediente', 'alergeni']) {
    if (!o[c + 'En']) continue;
    const ro = o[c + 'Ro'] ?? o[c];
    o[c + 'Ro'] = ro;
    o[c] = limba() === 'en' ? o[c + 'En'] : ro;
  }
  return o;
}
