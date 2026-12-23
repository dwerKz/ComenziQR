import { localizeaza } from '../utils/i18n.js';
const BASE_URL = '/api';

let tokenVizita = null;

async function cerere(path, options = {}) {
  if (tokenVizita) options = { ...options, headers: { ...options.headers, 'X-Vizita-Token': tokenVizita } };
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

const requestJson = (path, options) => cerere(path, options).then(localizeaza);

export function identificaMasa(id, token) {
  return requestJson('/mese/' + id + '?token=' + encodeURIComponent(token)).then((raspuns) => {
    tokenVizita = raspuns.tokenVizita;
    return raspuns;
  });
}

export function getMeniu() {
  return requestJson('/meniu');
}

export function creeazaComanda(vizitaId, itemi, numeClient) {
  return requestJson('/comenzi', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ vizitaId, itemi, numeClient }),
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

export const getRecomandari = (produsId) => requestJson('/meniu/' + produsId + '/recomandari');
export const getTimpEstimat = () => requestJson('/meniu/timp-estimat');
export const cheamaOspatar = (vizitaId) => requestJson('/vizite/' + vizitaId + '/cheama', { method: 'POST' });
export const evalueaza = (vizitaId, produsId, nota) =>
  requestJson('/vizite/' + vizitaId + '/evaluari', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ produsId, nota }),
  });

const cuCorp = (body) => ({ method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
export const platesteStripe = (vizitaId, cale) => requestJson('/vizite/' + vizitaId + '/stripe', cuCorp({ cale }));
export const confirmaStripe = (vizitaId, sesiune) => requestJson('/vizite/' + vizitaId + '/stripe/confirma', cuCorp({ sesiune }));
