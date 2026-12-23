import { t } from '../../utils/i18n.js';
import live from '../../utils/live.js';
import { useEffect, useState } from 'react';
import { cereNota, getNota, plateste } from '../../api/client.js';
import { useSesiune } from '../../context/SesiuneContext.jsx';
import { platesteStripe } from '../../api/client.js';
import Evaluare from './Evaluare.jsx';
import Incarcare from '../common/Incarcare.jsx';

export default function NotaPlata({ vizitaId, onInapoi }) {
  const [nota, setNota] = useState(null);
  const [eroare, setEroare] = useState(null);
  const [eroareRetea, setEroareRetea] = useState(null);
  const [seProceseaza, setSeProceseaza] = useState(false);

  function incarca() {
    getNota(vizitaId)
      .then((n) => {
        setNota(n);
        setEroareRetea(null);
      })
      .catch((e) => setEroareRetea(e.message || t('Nu am putut încărca nota.')));
  }

  useEffect(() => {
    incarca();
    const interval = live(incarca);
    return () => interval();
  }, [vizitaId]);

  // După plată, un refresh nu trebuie să deschidă singur o vizită nouă
  const { masa } = useSesiune();
  useEffect(() => {
    if (nota?.vizita.status === 'INCHISA') sessionStorage.removeItem('acces_' + masa.id);
  }, [nota, masa.id]);

  async function trimiteCerereaDeNota() {
    setSeProceseaza(true);
    setEroare(null);
    try {
      await cereNota(vizitaId);
      incarca();
    } catch (e) {
      setEroare(e.message || t('Nu am putut trimite cererea. Încearcă din nou.'));
    } finally {
      setSeProceseaza(false);
    }
  }

  async function trimitePlata(metoda) {
    setSeProceseaza(true);
    setEroare(null);
    try {
      await plateste(vizitaId, metoda);
      incarca();
    } catch (e) {
      setEroare(e.message || t('Plata a eșuat. Încearcă din nou sau cheamă un ospătar.'));
    } finally {
      setSeProceseaza(false);
    }
  }

  if (eroareRetea && !nota) {
    return <p className="stare-mesaj stare-eroare">{eroareRetea}</p>;
  }

  if (!nota) {
    return <Incarcare text={t('Se încarcă nota...')} />;
  }

  const inLucru = nota.comenzi.some((c) => c.status !== 'SERVITA');
  const peNume = {};
  for (const c of nota.comenzi) {
    const n = c.numeClient || t('Fără nume');
    peNume[n] = (peNume[n] || 0) + Number(c.total);
  }

  return (
    <div className="nota-plata">
      <button className="buton-inapoi" onClick={onInapoi}>
        {t('← Înapoi')}
      </button>

      <h1>{t('Nota ta')}</h1>

      <div className="lista-cos">
        {nota.comenzi.map((comanda) =>
          comanda.itemi.map((item) => (
            <div className="articol-nota" key={item.id}>
              <span>
                {item.cantitate} × {item.produs.nume}
              </span>
              <span>{(Number(item.pretUnitar) * item.cantitate).toFixed(2)} lei</span>
            </div>
          ))
        )}
      </div>

      <div className="total-cos">
        <span>{t('Total de plată')}</span>
        <span>{nota.totalGeneral.toFixed(2)} lei</span>
      </div>

      {Object.keys(peNume).length > 1 && (
        <div className="pe-persoane">
          <h2>{t('Pe persoane')}</h2>
          {Object.entries(peNume).map(([n, t]) => (
            <div className="articol-nota" key={n}>
              <span>{n}</span>
              <span>{t.toFixed(2)} lei</span>
            </div>
          ))}
        </div>
      )}

      {(eroare || eroareRetea) && <p className="stare-mesaj stare-eroare">{eroare || eroareRetea}</p>}

      {nota.vizita.status === 'ACTIVA' && (
        <button className="buton-principal" onClick={trimiteCerereaDeNota} disabled={seProceseaza}>
          {seProceseaza ? t('Se trimite...') : t('Cere nota')}
        </button>
      )}

      {nota.vizita.status === 'NOTA_CERUTA' && (
        <>
          <p className="nota-info">
            {t('Am anunțat restaurantul. Dacă mai comanzi ceva, cererea de notă se anulează. Poți plăti direct din aplicație (simulat) sau aștepta ospătarul.')}
          </p>
          {inLucru && <p className="nota-info">{t('Poți plăti după ce toate comenzile au fost servite.')}</p>}
          <div className="optiuni-plata">
            <button
              type="button"
              className="buton-secundar"
              disabled={inLucru}
              onClick={() =>
                platesteStripe(vizitaId, window.location.pathname + window.location.search)
                  .then((s) => window.location.assign(s.url))
                  .catch((e) => setEroare(e.message))
              }
            >
              {t('Plătește online (Stripe, test)')}
            </button>
            <button
              className="buton-principal"
              onClick={() => trimitePlata('card')}
              disabled={seProceseaza || inLucru}
            >
              {t('Plătește cu cardul (simulat)')}
            </button>
            <button
              className="buton-secundar"
              onClick={() => trimitePlata('numerar')}
              disabled={seProceseaza || inLucru || nota.vizita.metodaPlata === 'numerar'}
            >
              {nota.vizita.metodaPlata === 'numerar' ? t('Ospătarul vine să încaseze') : t('Plătesc numerar')}
            </button>
          </div>
        </>
      )}

      {nota.vizita.status === 'INCHISA' && <Evaluare vizitaId={vizitaId} comenzi={nota.comenzi} />}

      {nota.vizita.status === 'INCHISA' && (
        <p className="mesaj-multumire">{t('Masă achitată. Mulțumim pentru vizită!')}</p>
      )}
    </div>
  );
}
