import { localizeaza } from '../utils/i18n.js';
import { cuOferta } from '../utils/oferta.js';
import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CosContext = createContext(null);

export function CosProvider({ children, vizitaId }) {
  const cheieStocare = 'cos_' + vizitaId;
  const [articole, setArticole] = useState(() => {
    try {
      return localizeaza(JSON.parse(sessionStorage.getItem(cheieStocare))) || {};
    } catch {
      return {};
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(cheieStocare, JSON.stringify(articole));
    } catch {}
  }, [cheieStocare, articole]);

  function adaugaInCos(produs, cantitate = 1, observatii = '') {
    produs = cuOferta(produs);
    const cheie = produs.id + '|' + observatii;
    setArticole((prev) => {
      const existent = prev[cheie];
      const cantitateNoua = (existent?.cantitate || 0) + cantitate;
      return { ...prev, [cheie]: { cheie, observatii, produs, cantitate: cantitateNoua } };
    });
  }

  function seteazaCantitate(produsId, cantitate) {
    setArticole((prev) => {
      if (cantitate < 1) {
        const { [produsId]: _omis, ...rest } = prev;
        return rest;
      }
      return { ...prev, [produsId]: { ...prev[produsId], cantitate } };
    });
  }

  function scoateDinCos(produsId) {
    setArticole((prev) => {
      const { [produsId]: _omis, ...rest } = prev;
      return rest;
    });
  }

  function golesteCos() {
    setArticole({});
  }

  const listaArticole = useMemo(() => Object.values(articole), [articole]);

  const total = useMemo(
    () => listaArticole.reduce((sum, a) => sum + Number(a.produs.pret) * a.cantitate, 0),
    [listaArticole]
  );

  const numarArticole = useMemo(
    () => listaArticole.reduce((sum, a) => sum + a.cantitate, 0),
    [listaArticole]
  );

  const valoare = useMemo(
    () => ({
      articole: listaArticole,
      total,
      numarArticole,
      adaugaInCos,
      seteazaCantitate,
      scoateDinCos,
      golesteCos,
    }),
    [listaArticole, total, numarArticole]
  );

  return <CosContext.Provider value={valoare}>{children}</CosContext.Provider>;
}

export function useCos() {
  return useContext(CosContext);
}
