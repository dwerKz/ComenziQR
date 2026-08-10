import { useState } from 'react';
import { useCos } from '../../context/CosContext.jsx';
import { creeazaComanda } from '../../api/client.js';

export default function Cos({ vizitaId, onInapoi, onComandaTrimisa }) {
  const { articole, total, seteazaCantitate, scoateDinCos, golesteCos } = useCos();
  const [seTrimite, setSeTrimite] = useState(false);
  const [eroare, setEroare] = useState(null);

  async function trimiteComanda() {
    setSeTrimite(true);
    setEroare(null);

    try {
      const itemi = articole.map((a) => ({ produsId: a.produs.id, cantitate: a.cantitate }));
      const comanda = await creeazaComanda(vizitaId, itemi);
      golesteCos();
      onComandaTrimisa(comanda);
    } catch (e) {
      setEroare(e.message);
      setSeTrimite(false);
    }
  }

  if (articole.length === 0) {
    return (
      <div className="cos">
        <button className="buton-inapoi" onClick={onInapoi}>
          ← Înapoi la meniu
        </button>
        <p className="stare-mesaj">Coșul tău este gol.</p>
      </div>
    );
  }

  return (
    <div className="cos">
      <button className="buton-inapoi" onClick={onInapoi}>
        ← Înapoi la meniu
      </button>

      <h1>Coșul tău</h1>

      <div className="lista-cos">
        {articole.map(({ produs, cantitate }) => (
          <div className="articol-cos" key={produs.id}>
            <div className="articol-cos-info">
              <h3>{produs.nume}</h3>
              <span className="produs-pret">
                {(Number(produs.pret) * cantitate).toFixed(2)} lei
              </span>
            </div>
            <div className="articol-cos-control">
              <div className="selector-cantitate">
                <button onClick={() => seteazaCantitate(produs.id, cantitate - 1)}>−</button>
                <span>{cantitate}</span>
                <button onClick={() => seteazaCantitate(produs.id, cantitate + 1)}>+</button>
              </div>
              <button className="buton-elimina" onClick={() => scoateDinCos(produs.id)}>
                Elimină
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="total-cos">
        <span>Total</span>
        <span>{total.toFixed(2)} lei</span>
      </div>

      {eroare && <p className="stare-mesaj stare-eroare">{eroare}</p>}

      <button className="buton-principal" onClick={trimiteComanda} disabled={seTrimite}>
        {seTrimite ? 'Se trimite...' : 'Trimite comanda'}
      </button>
    </div>
  );
}
