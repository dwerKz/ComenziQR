import { t } from '../../utils/i18n.js';
import { useState } from 'react';
import { useCos } from '../../context/CosContext.jsx';
import { useSesiune } from '../../context/SesiuneContext.jsx';
import { creeazaComanda } from '../../api/client.js';

export default function Cos({ vizitaId, onInapoi, onComandaTrimisa }) {
  const { articole, total, seteazaCantitate, scoateDinCos, golesteCos } = useCos();
  const { nume } = useSesiune();
  const [seTrimite, setSeTrimite] = useState(false);
  const [eroare, setEroare] = useState(null);

  async function trimiteComanda() {
    setSeTrimite(true);
    setEroare(null);

    try {
      const itemi = articole.map((a) => ({ produsId: a.produs.id, cantitate: a.cantitate, observatii: a.observatii }));
      const comanda = await creeazaComanda(vizitaId, itemi, nume);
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
          {t('← Înapoi la meniu')}
        </button>
        <p className="stare-mesaj">{t('Coșul tău este gol.')}</p>
      </div>
    );
  }

  return (
    <div className="cos">
      <button className="buton-inapoi" onClick={onInapoi}>
        {t('← Înapoi la meniu')}
      </button>

      <h1>{t('Coșul tău')}</h1>

      <div className="lista-cos">
        {articole.map(({ cheie, observatii, produs, cantitate }) => (
          <div className="articol-cos" key={cheie}>
            <div className="articol-cos-info">
              <h3>{produs.nume}</h3>
              <span className="produs-pret">
                {(Number(produs.pret) * cantitate).toFixed(2)} lei
              </span>
            </div>
            {observatii && <p className="observatie">{observatii}</p>}
            <div className="articol-cos-control">
              <div className="selector-cantitate">
                <button onClick={() => seteazaCantitate(cheie, cantitate - 1)}>−</button>
                <span>{cantitate}</span>
                <button onClick={() => seteazaCantitate(cheie, cantitate + 1)}>+</button>
              </div>
              <button className="buton-elimina" onClick={() => scoateDinCos(cheie)}>
                {t('Elimină')}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="total-cos">
        <span>{t('Total')}</span>
        <span>{total.toFixed(2)} lei</span>
      </div>

      {eroare && <p className="stare-mesaj stare-eroare">{eroare}</p>}

      <button className="buton-principal" onClick={trimiteComanda} disabled={seTrimite}>
        {seTrimite ? t('Se trimite...') : t('Trimite comanda')}
      </button>
    </div>
  );
}
