import { useEffect, useState } from 'react';
import { getMeniu } from '../../api/client.js';
import ProdusCard from './ProdusCard.jsx';
import Incarcare from '../common/Incarcare.jsx';

export default function Meniu({ onSelectProdus }) {
  const [categorii, setCategorii] = useState(null);
  const [eroare, setEroare] = useState(null);

  useEffect(() => {
    getMeniu()
      .then(setCategorii)
      .catch((e) => setEroare(e.message || 'Nu am putut încărca meniul. Încearcă din nou.'));
  }, []);

  if (eroare) {
    return <p className="stare-mesaj stare-eroare">{eroare}</p>;
  }

  if (!categorii) {
    return <Incarcare text="Se încarcă meniul..." />;
  }

  if (categorii.length === 0) {
    return <p className="stare-mesaj">Meniul este momentan gol. Revino puțin mai târziu.</p>;
  }

  return (
    <div className="meniu">
      {categorii.map((categorie) => (
        <section className="categorie" key={categorie.id}>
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
