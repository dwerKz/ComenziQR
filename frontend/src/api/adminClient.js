const BASE_URL = '/api';

async function requestAdmin(path, token, options = {}) {
  let response;
  try {
    response = await fetch(BASE_URL + path, {
      ...options,
      headers: {
        ...(options.headers || {}),
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
    });
  } catch {
    throw new Error('Se pare că ai pierdut conexiunea la internet.');
  }

  // Sesiune expirată: înapoi la login
  if (response.status === 401 && token) {
    localStorage.removeItem('admin_token');
    window.location.assign('/admin/login');
  }

  if (response.status === 204) return null;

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

export function login(email, parola) {
  return requestAdmin('/admin/auth/login', null, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, parola }),
  });
}

export function getCategoriiAdmin(token) {
  return requestAdmin('/admin/categorii', token);
}

export function creeazaCategorie(token, date) {
  return requestAdmin('/admin/categorii', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(date),
  });
}

export function actualizeazaCategorie(token, id, date) {
  return requestAdmin('/admin/categorii/' + id, token, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(date),
  });
}

export function stergeCategorie(token, id) {
  return requestAdmin('/admin/categorii/' + id, token, { method: 'DELETE' });
}

export function creeazaProdus(token, date) {
  return requestAdmin('/admin/produse', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(date),
  });
}

export function actualizeazaProdus(token, id, date) {
  return requestAdmin('/admin/produse/' + id, token, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(date),
  });
}

export function stergeProdus(token, id) {
  return requestAdmin('/admin/produse/' + id, token, { method: 'DELETE' });
}

export function incarcaImagine(token, fisier) {
  const formData = new FormData();
  formData.append('imagine', fisier);
  return requestAdmin('/admin/upload', token, { method: 'POST', body: formData });
}

export function getComenziActive(token) {
  return requestAdmin('/admin/comenzi', token);
}

export function actualizeazaStatusComanda(token, id, status) {
  return requestAdmin('/admin/comenzi/' + id + '/status', token, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
}

export function getMeseAdmin(token) {
  return requestAdmin('/admin/mese', token);
}

export function creeazaMasa(token, numar) {
  return requestAdmin('/admin/mese', token, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ numar }),
  });
}

export function actualizeazaMasa(token, id, numar) {
  return requestAdmin('/admin/mese/' + id, token, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ numar }),
  });
}

export function regenereazaTokenMasa(token, id) {
  return requestAdmin('/admin/mese/' + id + '/regenereaza-token', token, { method: 'PATCH' });
}

export function inchideVizita(token, vizitaId) {
  return requestAdmin('/admin/vizite/' + vizitaId + '/inchide', token, { method: 'PATCH' });
}

export const getStatistici = (token) => requestAdmin('/admin/statistici', token);
export const preluat = (token, vizitaId) => requestAdmin('/admin/vizite/' + vizitaId + '/preluat', token, { method: 'POST' });
export const confirmaMasa = (token, vizitaId) => requestAdmin('/admin/vizite/' + vizitaId + '/confirma', token, { method: 'POST' });
