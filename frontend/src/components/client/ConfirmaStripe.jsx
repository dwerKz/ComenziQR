import { t } from '../../utils/i18n.js';
import { useEffect, useState } from 'react';
import { confirmaStripe } from '../../api/client.js';
import { useSesiune } from '../../context/SesiuneContext.jsx';

export default function ConfirmaStripe({ vizitaId }) {
  const [text, setText] = useState('');
  const { masa } = useSesiune();

  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const sesiune = q.get('stripe');
    if (!sesiune) return;
    q.delete('stripe');
    window.history.replaceState(null, '', window.location.pathname + '?' + q);
    confirmaStripe(vizitaId, sesiune)
      .then(() => {
        sessionStorage.removeItem('acces_' + masa.id);
        setText(t('Plata a fost confirmată. Mulțumim!'));
      })
      .catch((e) => setText(e.message));
  }, [vizitaId, masa.id]);

  return text ? <p className="alerta-nota" role="status">{text}</p> : null;
}
