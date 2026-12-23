import { t } from '../../utils/i18n.js';
import { useEffect, useState } from 'react';
import { getRecomandari } from '../../api/client.js';
import { useCos } from '../../context/CosContext.jsx';

export default function ProdusDetalii({ produs, onInapoi }) {
  const { adaugaInCos } = useCos();
  const [cantitate, setCantitate] = useState(1);
  const [observatii, setObservatii] = useState('');
  const [recomandari, setRecomandari] = useState([]);
  useEffect(() => {
    setRecomandari([]);
    getRecomandari(produs.id).then(setRecomandari).catch(() => {});
  }, [produs.id]);
  const [adaugat, setAdaugat] = useState(false);

  function scade() {
    setCantitate((c) => Math.max(1, c - 1));
  }

  function creste() {
    setCantitate((c) => c + 1);
  }

  function adauga() {
    adaugaInCos(produs, cantitate, observatii.trim());
    setAdaugat(true);
    setTimeout(onInapoi, 500);
  }

  return (
    <div className="produs-detalii">
      <button className="buton-inapoi" onClick={onInapoi}>
        {t('← Înapoi la meniu')}
      </button>

      {produs.imagineUrl && (
        <img className="produs-imagine" src={produs.imagineUrl} alt={produs.nume} />
      )}

      <h1>{produs.nume}</h1>
      <p className="produs-pret-mare">{Number(produs.pret).toFixed(2)} lei</p>

      {produs.descriere && <p className="produs-descriere">{produs.descriere}</p>}
      {produs.ingrediente && (
        <p className="produs-meta">
          <strong>{t('Ingrediente:')}</strong> {produs.ingrediente}
        </p>
      )}
      {produs.alergeni && (
        <p className="produs-meta">
          <strong>{t('Alergeni:')}</strong> {produs.alergeni}
        </p>
      )}

      {produs.disponibil && (
        <label className="camp-observatii">
          {t('Observații pentru bucătărie')}
          <textarea rows={2} maxLength={140} placeholder={t('De exemplu: fără ceapă')} value={observatii} onChange={(e) => setObservatii(e.target.value)} />
        </label>
      )}

      {recomandari.length > 0 && (
        <div className="recomandari">
          <h2>{t('Merge bine cu')}</h2>
          {recomandari.map((p) => (
            <div className="articol-nota" key={p.id}>
              <span>{p.nume}, {Number(p.pret).toFixed(2)} lei</span>
              <button
                type="button"
                className="buton-text"
                onClick={() => {
                  adaugaInCos(p, 1);
                  setRecomandari((lista) => lista.filter((x) => x.id !== p.id));
                }}
              >
                {t('Adaugă în coș')}
              </button>
            </div>
          ))}
        </div>
      )}

      {!produs.disponibil ? (
        <p className="stare-mesaj stare-eroare">{t('Acest produs nu este disponibil momentan.')}</p>
      ) : (
        <div className="bara-adaugare">
          <div className="selector-cantitate">
            <button onClick={scade} aria-label={t('Scade cantitatea')}>
              −
            </button>
            <span>{cantitate}</span>
            <button onClick={creste} aria-label={t('Crește cantitatea')}>
              +
            </button>
          </div>
          <button className="buton-principal" onClick={adauga} disabled={adaugat}>
            {adaugat ? t('Adăugat în coș') : t('Adaugă în coș · ') + (Number(produs.pret) * cantitate).toFixed(2) + ' lei'}
          </button>
        </div>
      )}
    </div>
  );
}
