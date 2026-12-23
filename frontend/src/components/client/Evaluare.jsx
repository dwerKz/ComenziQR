import { t } from '../../utils/i18n.js';
import { useState } from 'react';
import { evalueaza } from '../../api/client.js';

export default function Evaluare({ vizitaId, comenzi }) {
  const [note, setNote] = useState({});
  const produse = [...new Map(comenzi.flatMap((c) => c.itemi).map((i) => [i.produsId, i.produs.nume]))];

  async function noteaza(produsId, nota) {
    try {
      await evalueaza(vizitaId, produsId, nota);
      setNote((n) => ({ ...n, [produsId]: nota }));
    } catch {
      // nota rămâne neselectată, clientul poate apăsa din nou
    }
  }

  return (
    <div className="evaluare">
      <h2>{t('Cum a fost?')}</h2>
      {produse.map(([id, nume]) => (
        <div key={id}>
          <span>{nume}</span>
          {[1, 2, 3, 4, 5].map((n) => (
            <button type="button" key={n} aria-label={`${nume}: ${n} din 5`} aria-pressed={n <= (note[id] || 0)} onClick={() => noteaza(id, n)}>
              ★
            </button>
          ))}
        </div>
      ))}
    </div>
  );
}
