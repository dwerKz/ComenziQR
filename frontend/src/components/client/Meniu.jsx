import { t } from '../../utils/i18n.js';
import { cuOferta } from '../../utils/oferta.js';
import { useEffect, useState } from 'react';
import { getMeniu } from '../../api/client.js';
import ProdusCard from './ProdusCard.jsx';
import Incarcare from '../common/Incarcare.jsx';

export default function Meniu({ onSelectProdus }) {
  const [categorii, setCategorii] = useState(null);
  const [eroare, setEroare] = useState(null);

  const [excluse, setExcluse] = useState(() => JSON.parse(sessionStorage.getItem('alergeni') || '[]'));
  const [cautare, setCautare] = useState('');
  useEffect(() => sessionStorage.setItem('alergeni', JSON.stringify(excluse)), [excluse]);

  useEffect(() => {
    getMeniu()
      .then(setCategorii)
      .catch((e) => setEroare(e.message || t('Nu am putut încărca meniul. Încearcă din nou.')));
  }, []);

  if (eroare) {
    return <p className="stare-mesaj stare-eroare">{eroare}</p>;
  }

  if (!categorii) {
    return <Incarcare text={t('Se încarcă meniul...')} />;
  }

  if (categorii.length === 0) {
    return <p className="stare-mesaj">{t('Meniul este momentan gol. Revino puțin mai târziu.')}</p>;
  }

  const lista = (p) => (p.alergeni || '').split(',').map((a) => a.trim().toLowerCase()).filter(Boolean);
  const alergeni = [...new Set(categorii.flatMap((c) => c.produse.flatMap(lista)))].sort();
  const simplu = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const vizibile = categorii
    .map((c) => ({ ...c, produse: c.produse.filter((p) => simplu(p.nume).includes(simplu(cautare.trim())) && !lista(p).some((a) => excluse.includes(a))).map(cuOferta) }))
    .filter((c) => c.produse.length);
  const comuta = (a) => setExcluse((e) => (e.includes(a) ? e.filter((x) => x !== a) : [...e, a]));

  return (
    <div className="meniu">
      <input
        className="camp-nume"
        type="search"
        placeholder={t('Caută în meniu')}
        aria-label={t('Caută în meniu')}
        value={cautare}
        onChange={(e) => setCautare(e.target.value)}
      />
      <nav className="bara-categorii">
        {vizibile.map((c) => (
          <button type="button" key={c.id} onClick={() => document.getElementById('cat-' + c.id)?.scrollIntoView({ behavior: 'smooth' })}>
            {c.nume}
          </button>
        ))}
      </nav>
      {vizibile.length === 0 && <p className="stare-mesaj">{t('Niciun produs nu se potrivește.')}</p>}
      {alergeni.length > 0 && (
        <fieldset className="filtru-alergeni">
          <legend>{t('Ascunde produsele cu')}</legend>
          {alergeni.map((a) => (
            <button type="button" key={a} aria-pressed={excluse.includes(a)} onClick={() => comuta(a)}>
              {a}
            </button>
          ))}
          <p className="nota-info">{t('Pentru alergii, confirmă cu ospătarul.')}</p>
        </fieldset>
      )}
      {vizibile.map((categorie) => (
        <section className="categorie" id={'cat-' + categorie.id} key={categorie.id}>
          <h2>{categorie.nume}</h2>
          <div className="lista-produse">
            {categorie.produse.map((produs) => (
              <ProdusCard produs={produs} onSelect={onSelectProdus} key={produs.id} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
