import live from '../../utils/live.js';
import { confirmaMasa } from '../../api/adminClient.js';
import { useEffect, useRef, useState } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { useModal } from '../../context/ModalContext.jsx';
import { getComenziActive, actualizeazaStatusComanda } from '../../api/adminClient.js';
import Incarcare from '../../components/common/Incarcare.jsx';

const CHEIE_SUNET = 'admin_sunet_activat';

const ETICHETE_STATUS = {
  IN_ASTEPTARE: 'În așteptare',
  IN_PREPARARE: 'În preparare',
  GATA: 'Gata',
};

const URMATOAREA_ETAPA = {
  IN_ASTEPTARE: { status: 'IN_PREPARARE', eticheta: 'Începe prepararea' },
  IN_PREPARARE: { status: 'GATA', eticheta: 'Marchează gata' },
  GATA: { status: 'SERVITA', eticheta: 'Marchează servită' },
};

function timpScurs(creatLa) {
  const minute = Math.floor((Date.now() - new Date(creatLa).getTime()) / 60000);
  if (minute < 1) return 'chiar acum';
  return minute + ' min';
}

export default function AdminComenzi() {
  const { token } = useAdminAuth();
  const { confirma, anunta } = useModal();
  const [comenzi, setComenzi] = useState(null);
  const [eroare, setEroare] = useState(null);
  const [idInLucru, setIdInLucru] = useState(null);
  const [sunetActivat, setSunetActivat] = useState(() => localStorage.getItem(CHEIE_SUNET) === 'true');

  const audioContextRef = useRef(null);
  const sunetActivatRef = useRef(false);
  const idPrecedenteRef = useRef(null);

  useEffect(() => {
    sunetActivatRef.current = sunetActivat;
  }, [sunetActivat]);

  useEffect(() => {
    if (!sunetActivat) return;

    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }

    function deblocheaza() {
      audioContextRef.current?.resume();
    }

    window.addEventListener('click', deblocheaza, { once: true });
    window.addEventListener('keydown', deblocheaza, { once: true });

    return () => {
      window.removeEventListener('click', deblocheaza);
      window.removeEventListener('keydown', deblocheaza);
    };
  }, [sunetActivat]);

  function redaSunetNotificare() {
    const context = audioContextRef.current;
    if (!context) return;

    const oscilator = context.createOscillator();
    const gain = context.createGain();
    oscilator.type = 'sine';
    oscilator.frequency.value = 880;
    gain.gain.setValueAtTime(0.2, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.35);
    oscilator.connect(gain);
    gain.connect(context.destination);
    oscilator.start();
    oscilator.stop(context.currentTime + 0.35);
  }

  function comutaSunet() {
    if (!audioContextRef.current) {
      audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
    }
    audioContextRef.current.resume();

    setSunetActivat((activ) => {
      const activNou = !activ;
      localStorage.setItem(CHEIE_SUNET, String(activNou));
      if (activNou) redaSunetNotificare();
      return activNou;
    });
  }

  function incarca() {
    getComenziActive(token)
      .then((date) => {
        if (idPrecedenteRef.current) {
          const areComenziNoi = date.some((c) => !idPrecedenteRef.current.has(c.id));
          if (areComenziNoi && sunetActivatRef.current) redaSunetNotificare();
        }
        idPrecedenteRef.current = new Set(date.map((c) => c.id));
        setComenzi(date);
        setEroare(null);
      })
      .catch((e) => setEroare(e.message || 'Nu am putut încărca comenzile.'));
  }

  useEffect(() => {
    incarca();
    const interval = live(incarca);
    return () => interval();
  }, [token]);

  async function schimbaStatus(comanda, statusNou) {
    setIdInLucru(comanda.id);
    try {
      await actualizeazaStatusComanda(token, comanda.id, statusNou);
      incarca();
    } catch (e) {
      anunta(e.message);
    } finally {
      setIdInLucru(null);
    }
  }

  async function anuleaza(comanda) {
    const confirmat = await confirma('Anulezi comanda #' + comanda.id + '?');
    if (!confirmat) return;
    schimbaStatus(comanda, 'ANULATA');
  }

  if (eroare && !comenzi) return <p className="stare-mesaj stare-eroare">{eroare}</p>;
  if (!comenzi) return <Incarcare text="Se încarcă comenzile..." />;

  return (
    <div className="admin-comenzi">
      <div className="admin-meniu-antet">
        <h1>Comenzi active</h1>
        <button className="buton-secundar buton-sunet" onClick={comutaSunet}>
          {sunetActivat ? '🔔 Sunet activat' : '🔕 Activează sunetul'}
        </button>
      </div>

      {eroare && <p className="stare-mesaj stare-eroare">{eroare}</p>}
      {comenzi.length === 0 && <p className="nota-info">Nu există comenzi active momentan.</p>}

      <div className="grid-comenzi">
        {comenzi.map((comanda) => {
          const urmatoarea = URMATOAREA_ETAPA[comanda.status];
          const poateAnula = comanda.status === 'IN_ASTEPTARE' || comanda.status === 'IN_PREPARARE';

          return (
            <div className={'card-comanda-admin stare-' + comanda.status.toLowerCase()} key={comanda.id}>
              <div className="card-comanda-admin-antet">
                <span className="masa-eticheta">Masa {comanda.vizita.masa.numar}
                  {comanda.numeClient && ` · ${comanda.numeClient}`}</span>
                <span className="timp-eticheta">{timpScurs(comanda.creatLa)}</span>
              </div>

              {!comanda.vizita.confirmata && (
                <button className="buton-secundar" onClick={() => confirmaMasa(token, comanda.vizitaId).catch((e) => alert(e.message))}>
                  Confirmă că la masă e cineva
                </button>
              )}

              <ul className="card-comanda-itemi">
                {comanda.itemi.map((item) => (
                  <li key={item.id}>
                    {item.cantitate} × {item.produs.nume}
                    {item.observatii && <em className="observatie">{item.observatii}</em>}
                  </li>
                ))}
              </ul>

              <div className="card-comanda-admin-status">{ETICHETE_STATUS[comanda.status]}</div>

              <div className="actiuni-comanda-admin">
                {urmatoarea && (
                  <button
                    className="buton-principal"
                    onClick={() => schimbaStatus(comanda, urmatoarea.status)}
                    disabled={idInLucru === comanda.id}
                  >
                    {urmatoarea.eticheta}
                  </button>
                )}
                {poateAnula && (
                  <button
                    className="buton-text buton-pericol"
                    onClick={() => anuleaza(comanda)}
                    disabled={idInLucru === comanda.id}
                  >
                    Anulează
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
