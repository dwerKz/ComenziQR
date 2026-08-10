import { useState } from 'react';
import { useCos } from '../../context/CosContext.jsx';

export default function ProdusDetalii({ produs, onInapoi }) {
  const { adaugaInCos } = useCos();
  const [cantitate, setCantitate] = useState(1);
  const [adaugat, setAdaugat] = useState(false);

  function scade() {
    setCantitate((c) => Math.max(1, c - 1));
  }

  function creste() {
    setCantitate((c) => c + 1);
  }

  function adauga() {
    adaugaInCos(produs, cantitate);
    setAdaugat(true);
    setTimeout(onInapoi, 500);
  }

  return (
    <div className="produs-detalii">
      <button className="buton-inapoi" onClick={onInapoi}>
        ← Înapoi la meniu
      </button>

      {produs.imagineUrl && (
        <img className="produs-imagine" src={produs.imagineUrl} alt={produs.nume} />
      )}

      <h1>{produs.nume}</h1>
      <p className="produs-pret-mare">{Number(produs.pret).toFixed(2)} lei</p>

      {produs.descriere && <p className="produs-descriere">{produs.descriere}</p>}
      {produs.ingrediente && (
        <p className="produs-meta">
          <strong>Ingrediente:</strong> {produs.ingrediente}
        </p>
      )}
      {produs.alergeni && (
        <p className="produs-meta">
          <strong>Alergeni:</strong> {produs.alergeni}
        </p>
      )}

      {!produs.disponibil ? (
        <p className="stare-mesaj stare-eroare">Acest produs nu este disponibil momentan.</p>
      ) : (
        <div className="bara-adaugare">
          <div className="selector-cantitate">
            <button onClick={scade} aria-label="Scade cantitatea">
              −
            </button>
            <span>{cantitate}</span>
            <button onClick={creste} aria-label="Crește cantitatea">
              +
            </button>
          </div>
          <button className="buton-principal" onClick={adauga} disabled={adaugat}>
            {adaugat ? 'Adăugat în coș' : 'Adaugă în coș · ' + (Number(produs.pret) * cantitate).toFixed(2) + ' lei'}
          </button>
        </div>
      )}
    </div>
  );
}
