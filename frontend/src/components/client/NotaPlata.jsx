import { useEffect, useState } from 'react';
import { cereNota, getNota, plateste } from '../../api/client.js';
import Incarcare from '../common/Incarcare.jsx';

export default function NotaPlata({ vizitaId, onInapoi }) {
  const [nota, setNota] = useState(null);
  const [eroare, setEroare] = useState(null);
  const [seProceseaza, setSeProceseaza] = useState(false);

  function incarca() {
    getNota(vizitaId)
      .then(setNota)
      .catch((e) => setEroare(e.message || 'Nu am putut încărca nota.'));
  }

  useEffect(incarca, [vizitaId]);

  async function trimiteCerereaDeNota() {
    setSeProceseaza(true);
    setEroare(null);
    try {
      await cereNota(vizitaId);
      incarca();
    } catch (e) {
      setEroare(e.message || 'Nu am putut trimite cererea. Încearcă din nou.');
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
      setEroare(e.message || 'Plata a eșuat. Încearcă din nou sau cheamă un ospătar.');
    } finally {
      setSeProceseaza(false);
    }
  }

  if (eroare && !nota) {
    return <p className="stare-mesaj stare-eroare">{eroare}</p>;
  }

  if (!nota) {
    return <Incarcare text="Se încarcă nota..." />;
  }

  return (
    <div className="nota-plata">
      <button className="buton-inapoi" onClick={onInapoi}>
        ← Înapoi
      </button>

      <h1>Nota ta</h1>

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
        <span>Total de plată</span>
        <span>{nota.totalGeneral.toFixed(2)} lei</span>
      </div>

      {eroare && <p className="stare-mesaj stare-eroare">{eroare}</p>}

      {nota.vizita.status === 'ACTIVA' && (
        <button className="buton-principal" onClick={trimiteCerereaDeNota} disabled={seProceseaza}>
          {seProceseaza ? 'Se trimite...' : 'Cere nota'}
        </button>
      )}

      {nota.vizita.status === 'NOTA_CERUTA' && (
        <>
          <p className="nota-info">
            Am anunțat restaurantul. Poți plăti direct din aplicație (simulat) sau aștepta
            ospătarul.
          </p>
          <div className="optiuni-plata">
            <button
              className="buton-principal"
              onClick={() => trimitePlata('card')}
              disabled={seProceseaza}
            >
              Plătește cu cardul (simulat)
            </button>
            <button
              className="buton-secundar"
              onClick={() => trimitePlata('numerar')}
              disabled={seProceseaza}
            >
              Plătește cu numerar (simulat)
            </button>
          </div>
        </>
      )}

      {nota.vizita.status === 'INCHISA' && (
        <p className="mesaj-multumire">Masă achitată. Mulțumim pentru vizită!</p>
      )}
    </div>
  );
}
