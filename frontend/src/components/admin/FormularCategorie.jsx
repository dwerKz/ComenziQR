import { useState } from 'react';

export default function FormularCategorie({ categorie, onSalveaza, onAnuleaza }) {
  const [nume, setNume] = useState(categorie?.nume || '');
  const [numeEn, setNumeEn] = useState(categorie?.numeEn || '');
  const [ordine, setOrdine] = useState(categorie?.ordine ?? 0);
  const [eroare, setEroare] = useState(null);
  const [seSalveaza, setSeSalveaza] = useState(false);

  async function trimite(e) {
    e.preventDefault();
    if (!nume.trim()) {
      setEroare('Numele categoriei este obligatoriu.');
      return;
    }
    setSeSalveaza(true);
    setEroare(null);
    try {
      await onSalveaza({ nume: nume.trim(), numeEn: numeEn.trim(), ordine: Number(ordine) });
    } catch (e) {
      setEroare(e.message);
      setSeSalveaza(false);
    }
  }

  return (
    <form className="formular-categorie" onSubmit={trimite}>
      <input
        placeholder="Nume categorie"
        value={nume}
        onChange={(e) => setNume(e.target.value)}
        autoFocus
      />
      <input placeholder="Nume în engleză" value={numeEn} onChange={(e) => setNumeEn(e.target.value)} />
      <input
        type="number"
        placeholder="Ordine"
        value={ordine}
        onChange={(e) => setOrdine(e.target.value)}
        className="camp-ordine"
      />
      {eroare && <p className="stare-mesaj stare-eroare">{eroare}</p>}
      <div className="actiuni-formular">
        <button className="buton-secundar" type="button" onClick={onAnuleaza}>
          Anulează
        </button>
        <button className="buton-principal" type="submit" disabled={seSalveaza}>
          {seSalveaza ? 'Se salvează...' : 'Salvează'}
        </button>
      </div>
    </form>
  );
}
