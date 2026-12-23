import { t } from '../../utils/i18n.js';
import live from '../../utils/live.js';
import { useEffect, useState } from 'react';
import { useCos } from '../../context/CosContext.jsx';
import { getComenziVizita, getTimpEstimat } from '../../api/client.js';
import Incarcare from '../common/Incarcare.jsx';

const ETICHETE_STATUS = {
  IN_ASTEPTARE: t('În așteptare'),
  IN_PREPARARE: t('În preparare'),
  GATA: t('Gata'),
  SERVITA: t('Servită'),
};

const PASI_STATUS = ['IN_ASTEPTARE', 'IN_PREPARARE', 'GATA', 'SERVITA'];

export default function ComenzileTale({ vizitaId, onComandaNoua, onCereNota }) {
  const [comenzi, setComenzi] = useState(null);
  const [eroare, setEroare] = useState(null);
  const [minute, setMinute] = useState(null);
  const { adaugaInCos } = useCos();
  useEffect(() => {
    getTimpEstimat().then((r) => setMinute(r.minute)).catch(() => {});
  }, []);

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
          if (activ) setEroare(e.message || t('Nu am putut actualiza starea comenzilor.'));
        });
    }

    incarca();
    const interval = live(incarca);

    return () => {
      activ = false;
      interval();
    };
  }, [vizitaId]);

  if (!comenzi) {
    return eroare ? (
      <p className="stare-mesaj stare-eroare">{eroare}</p>
    ) : (
      <Incarcare text={t('Se încarcă comenzile...')} />
    );
  }

  return (
    <div className="comenzile-tale">
      <h1>{t('Comenzile tale')}</h1>
      {eroare && <p className="stare-mesaj stare-eroare">{eroare}</p>}

      {comenzi.map((comanda) => (
        <div className="card-comanda" key={comanda.id}>
          <div className="card-comanda-antet">
            <span>{t('Comanda #')}{comanda.id}</span>
            <span className="produs-pret">{Number(comanda.total).toFixed(2)} lei</span>
          </div>

          {minute && ['IN_ASTEPTARE', 'IN_PREPARARE'].includes(comanda.status) && (
            <p className="nota-info">
              {minute - (Date.now() - new Date(comanda.creatLa)) / 60000 >= 2
                ? `${t('Gata în circa')} ${Math.round(minute - (Date.now() - new Date(comanda.creatLa)) / 60000)} ${t('minute')}`
                : t('Ar trebui să fie gata în curând')}
            </p>
          )}

          <ul className="card-comanda-itemi">
            {comanda.itemi.map((item) => (
              <li key={item.id}>
                {item.cantitate} × {item.produs.nume}
                    {item.observatii && <em className="observatie">{item.observatii}</em>}
              </li>
            ))}
          </ul>
          <button
            type="button"
            className="buton-text"
            onClick={() => {
              comanda.itemi
                .filter((i) => i.produs.disponibil)
                .forEach((i) => adaugaInCos(i.produs, i.cantitate, i.observatii || ''));
              onComandaNoua();
            }}
          >
            {t('Comandă din nou')}
          </button>

          {comanda.status === 'ANULATA' ? (
            <p className="eticheta-anulata">{t('Comandă anulată')}</p>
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
          {t('Adaugă o comandă nouă')}
        </button>
        <button className="buton-secundar" onClick={onCereNota}>
          {t('Cere nota')}
        </button>
      </div>
    </div>
  );
}
