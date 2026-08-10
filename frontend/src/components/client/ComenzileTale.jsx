import { useEffect, useState } from 'react';
import { getComenziVizita } from '../../api/client.js';
import Incarcare from '../common/Incarcare.jsx';

const ETICHETE_STATUS = {
  IN_ASTEPTARE: 'În așteptare',
  IN_PREPARARE: 'În preparare',
  GATA: 'Gata',
  SERVITA: 'Servită',
};

const PASI_STATUS = ['IN_ASTEPTARE', 'IN_PREPARARE', 'GATA', 'SERVITA'];

export default function ComenzileTale({ vizitaId, onComandaNoua, onCereNota }) {
  const [comenzi, setComenzi] = useState(null);
  const [eroare, setEroare] = useState(null);

  useEffect(() => {
    let activ = true;

    function incarca() {
      getComenziVizita(vizitaId)
        .then((date) => {
          if (activ) {
            setComenzi(date);
            setEroare(null);
          }
        })
        .catch((e) => {
          if (activ) setEroare(e.message || 'Nu am putut actualiza starea comenzilor.');
        });
    }

    incarca();
    const interval = setInterval(incarca, 4000);

    return () => {
      activ = false;
      clearInterval(interval);
    };
  }, [vizitaId]);

  if (!comenzi) {
    return <Incarcare text="Se încarcă comenzile..." />;
  }

  return (
    <div className="comenzile-tale">
      <h1>Comenzile tale</h1>
      {eroare && <p className="stare-mesaj stare-eroare">{eroare}</p>}

      {comenzi.map((comanda) => (
        <div className="card-comanda" key={comanda.id}>
          <div className="card-comanda-antet">
            <span>Comanda #{comanda.id}</span>
            <span className="produs-pret">{Number(comanda.total).toFixed(2)} lei</span>
          </div>

          <ul className="card-comanda-itemi">
            {comanda.itemi.map((item) => (
              <li key={item.id}>
                {item.cantitate} × {item.produs.nume}
              </li>
            ))}
          </ul>

          {comanda.status === 'ANULATA' ? (
            <p className="eticheta-anulata">Comandă anulată</p>
          ) : (
            <div className="progres-status">
              {PASI_STATUS.map((pas, index) => {
                const indexCurent = PASI_STATUS.indexOf(comanda.status);
                const stareEtapa =
                  index < indexCurent ? 'complet' : index === indexCurent ? 'curent' : 'urmatoare';
                return (
                  <div className={'etapa-status etapa-' + stareEtapa} key={pas}>
                    <span className="etapa-punct" />
                    <span>{ETICHETE_STATUS[pas]}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}

      <div className="actiuni-comenzi">
        <button className="buton-secundar" onClick={onComandaNoua}>
          Adaugă o comandă nouă
        </button>
        <button className="buton-secundar" onClick={onCereNota}>
          Cere nota
        </button>
      </div>
    </div>
  );
}
