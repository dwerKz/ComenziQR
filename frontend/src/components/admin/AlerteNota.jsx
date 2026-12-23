import live from '../../utils/live.js';
import { useEffect, useState } from 'react';
import { getMeseAdmin, preluat } from '../../api/adminClient.js';

export default function AlerteNota({ token }) {
  const [mese, setMese] = useState([]);
  const incarca = () => getMeseAdmin(token).then(setMese).catch(() => {});

  useEffect(() => {
    incarca();
    const interval = live(incarca);
    return () => interval();
  }, [token]);

  const note = mese.filter((m) => m.vizitaActiva?.status === 'NOTA_CERUTA');
  const chemari = mese.filter((m) => m.vizitaActiva?.chematLa);
  if (!note.length && !chemari.length) return null;

  return (
    <div className="alerta-nota" role="status">
      {note.length > 0 && (
        <div>
          Cer nota:{' '}
          {note.map((m) => 'masa ' + m.numar + (m.vizitaActiva.metodaPlata === 'numerar' ? ' (numerar)' : '')).join(', ')}
        </div>
      )}
      {chemari.map((m) => (
        <div key={m.id}>
          Masa {m.numar} cheamă ospătarul{' '}
          <button className="buton-text" onClick={() => preluat(token, m.vizitaActiva.id).then(incarca)}>
            Am preluat
          </button>
        </div>
      ))}
    </div>
  );
}
