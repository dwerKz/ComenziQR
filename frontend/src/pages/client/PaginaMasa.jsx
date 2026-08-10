import { useState } from 'react';
import { SesiuneProvider, useSesiune } from '../../context/SesiuneContext.jsx';
import { CosProvider } from '../../context/CosContext.jsx';
import AntetMasa from '../../components/client/AntetMasa.jsx';
import Meniu from '../../components/client/Meniu.jsx';
import ProdusDetalii from '../../components/client/ProdusDetalii.jsx';
import Cos from '../../components/client/Cos.jsx';
import ComenzileTale from '../../components/client/ComenzileTale.jsx';
import NotaPlata from '../../components/client/NotaPlata.jsx';
import BaraCos from '../../components/client/BaraCos.jsx';
import Incarcare from '../../components/common/Incarcare.jsx';

function EcranAcces() {
  const { continuaCaVizitator, continuaCuNume } = useSesiune();
  const [numeVizibil, setNumeVizibil] = useState(false);
  const [nume, setNume] = useState('');

  function trimiteNume(e) {
    e.preventDefault();
    continuaCuNume(nume.trim() || null);
  }

  return (
    <div className="ecran-acces">
      <h1>Bine ai venit!</h1>
      <p className="nota-info">Alege cum vrei să continui pentru a vedea meniul și a comanda.</p>

      {!numeVizibil ? (
        <>
          <button className="buton-principal" onClick={continuaCaVizitator}>
            Continuă ca vizitator
          </button>
          <button className="buton-secundar" onClick={() => setNumeVizibil(true)}>
            Identifică-te cu numele tău
          </button>
        </>
      ) : (
        <form onSubmit={trimiteNume} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <input
            className="camp-nume"
            type="text"
            placeholder="Numele tău"
            value={nume}
            onChange={(e) => setNume(e.target.value)}
            autoFocus
          />
          <button className="buton-principal" type="submit">
            Continuă
          </button>
        </form>
      )}
    </div>
  );
}

function EcranMasa() {
  const { masa, vizitaId } = useSesiune();
  const [vizualizare, setVizualizare] = useState('meniu');
  const [produsSelectat, setProdusSelectat] = useState(null);

  function selecteazaProdus(produs) {
    setProdusSelectat(produs);
    setVizualizare('produs');
  }

  return (
    <CosProvider>
      <AntetMasa masa={masa} />

      {vizualizare === 'meniu' && <Meniu onSelectProdus={selecteazaProdus} />}

      {vizualizare === 'produs' && produsSelectat && (
        <ProdusDetalii produs={produsSelectat} onInapoi={() => setVizualizare('meniu')} />
      )}

      {vizualizare === 'cos' && (
        <Cos
          vizitaId={vizitaId}
          onInapoi={() => setVizualizare('meniu')}
          onComandaTrimisa={() => setVizualizare('comenzi')}
        />
      )}

      {vizualizare === 'comenzi' && (
        <ComenzileTale
          vizitaId={vizitaId}
          onComandaNoua={() => setVizualizare('meniu')}
          onCereNota={() => setVizualizare('nota')}
        />
      )}

      {vizualizare === 'nota' && (
        <NotaPlata vizitaId={vizitaId} onInapoi={() => setVizualizare('comenzi')} />
      )}

      {vizualizare === 'meniu' && <BaraCos onDeschide={() => setVizualizare('cos')} />}
    </CosProvider>
  );
}

function ContinutMasa() {
  const { modAcces, stare, eroare } = useSesiune();

  if (!modAcces) {
    return <EcranAcces />;
  }

  if (stare === 'incarcare' || stare === 'init') {
    return <Incarcare text="Se identifică masa..." />;
  }

  if (stare === 'eroare') {
    return <p className="stare-mesaj stare-eroare">{eroare}</p>;
  }

  return <EcranMasa />;
}

export default function PaginaMasa() {
  return (
    <SesiuneProvider>
      <ContinutMasa />
    </SesiuneProvider>
  );
}
