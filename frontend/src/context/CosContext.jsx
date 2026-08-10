import { createContext, useContext, useMemo, useState } from 'react';

const CosContext = createContext(null);

export function CosProvider({ children }) {
  const [articole, setArticole] = useState({});

  function adaugaInCos(produs, cantitate = 1) {
    setArticole((prev) => {
      const existent = prev[produs.id];
      const cantitateNoua = (existent?.cantitate || 0) + cantitate;
      return { ...prev, [produs.id]: { produs, cantitate: cantitateNoua } };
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
