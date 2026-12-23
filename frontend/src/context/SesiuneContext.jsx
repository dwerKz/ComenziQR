import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { identificaMasa } from '../api/client.js';

const SesiuneContext = createContext(null);
const CHEIE_STOCARE = 'sesiune_masa';

export function SesiuneProvider({ children }) {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [salvat] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem('acces_' + id)) || {};
    } catch {
      return {};
    }
  });
  const [modAcces, setModAcces] = useState(salvat.modAcces || null);
  const [masa, setMasa] = useState(null);
  const [vizitaId, setVizitaId] = useState(null);
  const [stare, setStare] = useState('init');
  const [eroare, setEroare] = useState(null);

  useEffect(() => {
    if (!modAcces) return;

    if (!id || !token) {
      setStare('eroare');
      setEroare('Link invalid: lipsește masa sau tokenul din adresă.');
      return;
    }

    setStare('incarcare');

    identificaMasa(id, token)
      .then((raspuns) => {
        setMasa(raspuns.masa);
        setVizitaId(raspuns.vizitaId);
        setStare('gata');
        localStorage.setItem(
          CHEIE_STOCARE,
          JSON.stringify({ modAcces, masaId: raspuns.masa.id, vizitaId: raspuns.vizitaId })
        );
      })
      .catch((e) => {
        setStare('eroare');
        setEroare(
          e.status === 404 ? 'Masă invalidă sau cod QR expirat.' : e.message || 'Nu ne putem conecta la restaurant acum.'
        );
      });
  }, [modAcces, id, token]);

  const [nume, setNume] = useState(salvat.nume || null);
  useEffect(() => {
    if (modAcces) sessionStorage.setItem('acces_' + id, JSON.stringify({ modAcces, nume }));
  }, [id, modAcces, nume]);

  function continuaCaVizitator() {
    setModAcces('vizitator');
  }

  function continuaCuNume(numeIntrodus) {
    setNume(numeIntrodus);
    setModAcces('identificat');
  }

  const valoare = useMemo(
    () => ({ modAcces, masa, vizitaId, nume, stare, eroare, continuaCaVizitator, continuaCuNume }),
    [modAcces, masa, vizitaId, nume, stare, eroare]
  );

  return <SesiuneContext.Provider value={valoare}>{children}</SesiuneContext.Provider>;
}

export function useSesiune() {
  return useContext(SesiuneContext);
}
