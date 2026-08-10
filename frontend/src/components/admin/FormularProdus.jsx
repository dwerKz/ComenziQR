import { useState } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { incarcaImagine } from '../../api/adminClient.js';

export default function FormularProdus({ produs, categorii, categorieImplicita, onSalveaza, onAnuleaza }) {
  const { token } = useAdminAuth();
  const [nume, setNume] = useState(produs?.nume || '');
  const [categorieId, setCategorieId] = useState(produs?.categorieId || categorieImplicita || categorii[0]?.id);
  const [descriere, setDescriere] = useState(produs?.descriere || '');
  const [pret, setPret] = useState(produs?.pret ?? '');
  const [ingrediente, setIngrediente] = useState(produs?.ingrediente || '');
  const [alergeni, setAlergeni] = useState(produs?.alergeni || '');
  const [imagineUrl, setImagineUrl] = useState(produs?.imagineUrl || '');
  const [disponibil, setDisponibil] = useState(produs?.disponibil ?? true);
  const [seIncarcaImagine, setSeIncarcaImagine] = useState(false);
  const [seSalveaza, setSeSalveaza] = useState(false);
  const [eroare, setEroare] = useState(null);

  async function alegeImagine(e) {
    const fisier = e.target.files[0];
    if (!fisier) return;
    setSeIncarcaImagine(true);
    setEroare(null);
    try {
      const { url } = await incarcaImagine(token, fisier);
      setImagineUrl(url);
    } catch {
      setEroare('Încărcarea imaginii a eșuat.');
    } finally {
      setSeIncarcaImagine(false);
    }
  }

  async function trimite(e) {
    e.preventDefault();
    if (!nume.trim() || pret === '') {
      setEroare('Numele și prețul sunt obligatorii.');
      return;
    }
    setSeSalveaza(true);
    setEroare(null);
    try {
      await onSalveaza({
        categorieId: Number(categorieId),
        nume: nume.trim(),
        descriere: descriere.trim() || null,
        pret: Number(pret),
        ingrediente: ingrediente.trim() || null,
        alergeni: alergeni.trim() || null,
        imagineUrl: imagineUrl || null,
        disponibil,
      });
    } catch (e) {
      setEroare(e.message);
      setSeSalveaza(false);
    }
  }

  return (
    <form className="formular-produs" onSubmit={trimite}>
      <h3>{produs ? 'Editează produs' : 'Produs nou'}</h3>

      <label>
        Nume
        <input value={nume} onChange={(e) => setNume(e.target.value)} required />
      </label>

      <label>
        Categorie
        <select value={categorieId} onChange={(e) => setCategorieId(e.target.value)}>
          {categorii.map((c) => (
            <option value={c.id} key={c.id}>
              {c.nume}
            </option>
          ))}
        </select>
      </label>

      <label>
        Descriere
        <textarea value={descriere} onChange={(e) => setDescriere(e.target.value)} rows={2} />
      </label>

      <label>
        Preț (lei)
        <input
          type="number"
          step="0.01"
          min="0"
          value={pret}
          onChange={(e) => setPret(e.target.value)}
          required
        />
      </label>

      <label>
        Ingrediente
        <input value={ingrediente} onChange={(e) => setIngrediente(e.target.value)} />
      </label>

      <label>
        Alergeni
        <input value={alergeni} onChange={(e) => setAlergeni(e.target.value)} />
      </label>

      <label>
        Imagine
        <input type="file" accept="image/*" onChange={alegeImagine} />
      </label>
      {seIncarcaImagine && <p className="nota-info">Se încarcă imaginea...</p>}
      {imagineUrl && <img className="previzualizare-imagine" src={imagineUrl} alt="" />}

      <label className="camp-checkbox">
        <input
          type="checkbox"
          checked={disponibil}
          onChange={(e) => setDisponibil(e.target.checked)}
        />
        Disponibil în meniu
      </label>

      {eroare && <p className="stare-mesaj stare-eroare">{eroare}</p>}

      <div className="actiuni-formular">
        <button className="buton-secundar" type="button" onClick={onAnuleaza}>
          Anulează
        </button>
        <button className="buton-principal" type="submit" disabled={seSalveaza || seIncarcaImagine}>
          {seSalveaza ? 'Se salvează...' : 'Salvează'}
        </button>
      </div>
    </form>
  );
}
