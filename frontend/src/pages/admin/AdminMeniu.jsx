import { useEffect, useState } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import {
  getCategoriiAdmin,
  creeazaCategorie,
  actualizeazaCategorie,
  stergeCategorie,
  creeazaProdus,
  actualizeazaProdus,
  stergeProdus,
} from '../../api/adminClient.js';
import FormularCategorie from '../../components/admin/FormularCategorie.jsx';
import FormularProdus from '../../components/admin/FormularProdus.jsx';
import Incarcare from '../../components/common/Incarcare.jsx';
import { useModal } from '../../context/ModalContext.jsx';

export default function AdminMeniu() {
  const { token } = useAdminAuth();
  const { confirma, anunta } = useModal();
  const [categorii, setCategorii] = useState(null);
  const [eroare, setEroare] = useState(null);

  const [categorieInEditare, setCategorieInEditare] = useState(undefined);
  const [afiseazaFormularCategorieNoua, setAfiseazaFormularCategorieNoua] = useState(false);

  const [produsInEditare, setProdusInEditare] = useState(undefined);
  const [categorieProdusNou, setCategorieProdusNou] = useState(null);

  function incarca() {
    getCategoriiAdmin(token)
      .then((date) => {
        setCategorii(date);
        setEroare(null);
      })
      .catch((e) => setEroare(e.message || 'Nu am putut încărca meniul.'));
  }

  useEffect(incarca, [token]);

  async function salveazaCategorie(date) {
    if (categorieInEditare) {
      await actualizeazaCategorie(token, categorieInEditare.id, date);
    } else {
      await creeazaCategorie(token, date);
    }
    setCategorieInEditare(undefined);
    setAfiseazaFormularCategorieNoua(false);
    incarca();
  }

  async function eliminaCategorie(categorie) {
    const confirmat = await confirma('Ștergi categoria "' + categorie.nume + '"?');
    if (!confirmat) return;
    try {
      await stergeCategorie(token, categorie.id);
      incarca();
    } catch (e) {
      anunta(e.message);
    }
  }

  async function salveazaProdus(date) {
    if (produsInEditare) {
      await actualizeazaProdus(token, produsInEditare.id, date);
    } else {
      await creeazaProdus(token, date);
    }
    setProdusInEditare(undefined);
    setCategorieProdusNou(null);
    incarca();
  }

  async function eliminaProdus(produs) {
    const confirmat = await confirma('Ștergi produsul "' + produs.nume + '"?');
    if (!confirmat) return;
    try {
      await stergeProdus(token, produs.id);
      incarca();
    } catch (e) {
      anunta(e.message);
    }
  }

  async function comutaDisponibilitate(produs) {
    await actualizeazaProdus(token, produs.id, { disponibil: !produs.disponibil });
    incarca();
  }

  if (eroare) return <p className="stare-mesaj stare-eroare">{eroare}</p>;
  if (!categorii) return <Incarcare text="Se încarcă meniul..." />;

  return (
    <div className="admin-meniu">
      <div className="admin-meniu-antet">
        <h1>Meniu</h1>
        <button className="buton-principal" onClick={() => setAfiseazaFormularCategorieNoua(true)}>
          Adaugă categorie
        </button>
      </div>

      {afiseazaFormularCategorieNoua && (
        <FormularCategorie
          onSalveaza={salveazaCategorie}
          onAnuleaza={() => setAfiseazaFormularCategorieNoua(false)}
        />
      )}

      {categorii.map((categorie) => (
        <section className="admin-categorie" key={categorie.id}>
          {categorieInEditare?.id === categorie.id ? (
            <FormularCategorie
              categorie={categorie}
              onSalveaza={salveazaCategorie}
              onAnuleaza={() => setCategorieInEditare(undefined)}
            />
          ) : (
            <div className="admin-categorie-antet">
              <h2>{categorie.nume}</h2>
              <div className="actiuni-rand">
                <button className="buton-text" onClick={() => setCategorieInEditare(categorie)}>
                  Redenumește
                </button>
                <button className="buton-text buton-pericol" onClick={() => eliminaCategorie(categorie)}>
                  Șterge
                </button>
              </div>
            </div>
          )}

          <div className="admin-lista-produse">
            {categorie.produse.map((produs) =>
              produsInEditare?.id === produs.id ? (
                <FormularProdus
                  key={produs.id}
                  produs={produs}
                  categorii={categorii}
                  onSalveaza={salveazaProdus}
                  onAnuleaza={() => setProdusInEditare(undefined)}
                />
              ) : (
                <div className="admin-rand-produs" key={produs.id}>
                  <div className="admin-rand-produs-info">
                    <span>{produs.nume}</span>
                    <span className="produs-pret">{Number(produs.pret).toFixed(2)} lei</span>
                  </div>
                  <div className="actiuni-rand">
                    <label className="comutator">
                      <input
                        type="checkbox"
                        checked={produs.disponibil}
                        onChange={() => comutaDisponibilitate(produs)}
                      />
                      Disponibil
                    </label>
                    <button className="buton-text" onClick={() => setProdusInEditare(produs)}>
                      Editează
                    </button>
                    <button className="buton-text buton-pericol" onClick={() => eliminaProdus(produs)}>
                      Șterge
                    </button>
                  </div>
                </div>
              )
            )}

            {categorieProdusNou === categorie.id && (
              <FormularProdus
                categorii={categorii}
                categorieImplicita={categorie.id}
                onSalveaza={salveazaProdus}
                onAnuleaza={() => setCategorieProdusNou(null)}
              />
            )}
          </div>

          <button className="buton-secundar" onClick={() => setCategorieProdusNou(categorie.id)}>
            Adaugă produs
          </button>
        </section>
      ))}
    </div>
  );
}
