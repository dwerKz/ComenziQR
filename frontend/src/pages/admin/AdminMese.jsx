import live from '../../utils/live.js';
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { useModal } from '../../context/ModalContext.jsx';
import {
  getMeseAdmin,
  creeazaMasa,
  actualizeazaMasa,
  regenereazaTokenMasa,
  inchideVizita,
} from '../../api/adminClient.js';
import Incarcare from '../../components/common/Incarcare.jsx';
import ZonaPrintareQR from '../../components/admin/ZonaPrintareQR.jsx';

function linkMasa(masa) {
  return window.location.origin + '/masa/' + masa.id + '?token=' + masa.tokenQr;
}

function CardMasa({ masa, onInchideVizita, onRedenumeste, onRegenereazaToken }) {
  const { confirma, anunta } = useModal();
  const [qrDataUrl, setQrDataUrl] = useState(null);
  const [seInchide, setSeInchide] = useState(false);
  const [seEditeaza, setSeEditeaza] = useState(false);
  const [numarNou, setNumarNou] = useState(masa.numar);
  const [seSalveaza, setSeSalveaza] = useState(false);
  const [seRegenereaza, setSeRegenereaza] = useState(false);

  useEffect(() => {
    QRCode.toDataURL(linkMasa(masa), { margin: 1, width: 160 }).then(setQrDataUrl);
  }, [masa.id, masa.tokenQr]);

  const status = masa.vizitaActiva
    ? masa.vizitaActiva.status === 'NOTA_CERUTA'
      ? 'Nota cerută'
      : 'Ocupată'
    : 'Liberă';

  async function inchide() {
    const confirmat = await confirma(
      'Închizi vizita mesei ' + masa.numar + '? Confirmă doar după ce ai încasat banii.'
    );
    if (!confirmat) return;

    setSeInchide(true);
    try {
      await onInchideVizita(masa.vizitaActiva.id);
    } catch (e) {
      anunta(e.message);
    } finally {
      setSeInchide(false);
    }
  }

  async function salveazaRedenumire(e) {
    e.preventDefault();
    if (!numarNou.trim()) return;
    setSeSalveaza(true);
    try {
      await onRedenumeste(masa.id, numarNou.trim());
      setSeEditeaza(false);
    } catch (e) {
      anunta(e.message);
    } finally {
      setSeSalveaza(false);
    }
  }

  async function regenereaza() {
    const confirmat = await confirma(
      'Regenerezi codul QR al mesei ' + masa.numar + '? Codul vechi (deja printat) nu va mai funcționa.'
    );
    if (!confirmat) return;

    setSeRegenereaza(true);
    try {
      await onRegenereazaToken(masa.id);
    } catch (e) {
      anunta(e.message);
    } finally {
      setSeRegenereaza(false);
    }
  }

  return (
    <div className={'card-masa' + (masa.vizitaActiva ? ' card-masa-ocupata' : '')}>
      <div className="card-masa-antet">
        {seEditeaza ? (
          <form className="formular-redenumire-masa" onSubmit={salveazaRedenumire}>
            <input value={numarNou} onChange={(e) => setNumarNou(e.target.value)} autoFocus />
            <button className="buton-text" type="submit" disabled={seSalveaza}>
              Salvează
            </button>
            <button
              className="buton-text"
              type="button"
              onClick={() => {
                setSeEditeaza(false);
                setNumarNou(masa.numar);
              }}
            >
              Anulează
            </button>
          </form>
        ) : (
          <>
            <span className="masa-eticheta">Masa {masa.numar}</span>
            <button className="buton-text" onClick={() => setSeEditeaza(true)}>
              Redenumește
            </button>
          </>
        )}
        <span className="stare-masa">{status}</span>
      </div>

      {qrDataUrl && <img className="qr-masa" src={qrDataUrl} alt={'Cod QR masa ' + masa.numar} />}
      <p className="link-masa">{linkMasa(masa)}</p>

      <button className="buton-text buton-regenereaza-token" onClick={regenereaza} disabled={seRegenereaza}>
        {seRegenereaza ? 'Se regenerează...' : 'Regenerează codul QR'}
      </button>

      {masa.vizitaActiva && (
        <button
          className="buton-text buton-pericol buton-inchide-vizita"
          onClick={inchide}
          disabled={seInchide}
        >
          {seInchide ? 'Se închide...' : 'Închide vizita'}
        </button>
      )}
    </div>
  );
}

export default function AdminMese() {
  const { token } = useAdminAuth();
  const { anunta } = useModal();
  const [mese, setMese] = useState(null);
  const [eroare, setEroare] = useState(null);
  const [numarNou, setNumarNou] = useState('');
  const [seSalveaza, setSeSalveaza] = useState(false);

  function incarca() {
    getMeseAdmin(token)
      .then((date) => {
        setMese(date);
        setEroare(null);
      })
      .catch((e) => setEroare(e.message || 'Nu am putut încărca mesele.'));
  }

  useEffect(() => {
    incarca();
    const interval = live(incarca);
    return () => interval();
  }, [token]);

  async function adaugaMasa(e) {
    e.preventDefault();
    if (!numarNou.trim()) return;
    setSeSalveaza(true);
    try {
      await creeazaMasa(token, numarNou.trim());
      setNumarNou('');
      incarca();
    } catch (e) {
      anunta(e.message);
    } finally {
      setSeSalveaza(false);
    }
  }

  async function inchideManualVizita(vizitaId) {
    await inchideVizita(token, vizitaId);
    incarca();
  }

  async function redenumesteMasa(id, numarNou) {
    await actualizeazaMasa(token, id, numarNou);
    incarca();
  }

  async function regenereazaToken(id) {
    await regenereazaTokenMasa(token, id);
    incarca();
  }

  if (eroare) return <p className="stare-mesaj stare-eroare">{eroare}</p>;
  if (!mese) return <Incarcare text="Se încarcă mesele..." />;

  return (
    <div className="admin-mese">
      <div className="admin-meniu-antet">
        <h1>Mese</h1>
        <div className="actiuni-admin-mese">
          <button className="buton-secundar" onClick={() => window.print()}>
            Printează toate codurile QR
          </button>
          <form className="formular-masa-noua" onSubmit={adaugaMasa}>
            <input
              placeholder="Număr masă"
              value={numarNou}
              onChange={(e) => setNumarNou(e.target.value)}
            />
            <button className="buton-principal" type="submit" disabled={seSalveaza}>
              {seSalveaza ? 'Se adaugă...' : 'Adaugă masă'}
            </button>
          </form>
        </div>
      </div>

      <div className="grid-mese">
        {mese.map((masa) => (
          <CardMasa
            masa={masa}
            onInchideVizita={inchideManualVizita}
            onRedenumeste={redenumesteMasa}
            onRegenereazaToken={regenereazaToken}
            key={masa.id}
          />
        ))}
      </div>

      <ZonaPrintareQR mese={mese} />
    </div>
  );
}
