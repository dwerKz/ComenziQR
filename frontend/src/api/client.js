const BASE_URL = '/api';

async function requestJson(path, options) {
  let response;
  try {
    response = await fetch(BASE_URL + path, options);
  } catch {
    throw new Error('Se pare că ai pierdut conexiunea la internet.');
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error('Răspuns invalid de la server.');
  }

  if (!response.ok) {
    const eroare = new Error(data.eroare || 'Eroare necunoscută');
    eroare.status = response.status;
    throw eroare;
  }

  return data;
}

export function identificaMasa(id, token) {
  return requestJson('/mese/' + id + '?token=' + encodeURIComponent(token));
}

export function getMeniu() {
  return requestJson('/meniu');
}

export function creeazaComanda(vizitaId, itemi) {
  return requestJson('/comenzi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vizitaId, itemi }),
  });
}

export function getComenziVizita(vizitaId) {
  return requestJson('/comenzi/vizita/' + vizitaId);
}

export function cereNota(vizitaId) {
  return requestJson('/vizite/' + vizitaId + '/cere-nota', { method: 'PATCH' });
}

export function getNota(vizitaId) {
  return requestJson('/vizite/' + vizitaId + '/nota');
}

export function plateste(vizitaId, metodaPlata) {
  return requestJson('/vizite/' + vizitaId + '/plateste', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ metodaPlata }),
  });
}
