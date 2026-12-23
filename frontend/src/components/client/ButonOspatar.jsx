import { t } from '../../utils/i18n.js';
import { useState } from 'react';
import { cheamaOspatar } from '../../api/client.js';

export default function ButonOspatar({ vizitaId }) {
  const [text, setText] = useState(t('Cheamă ospătarul'));

  async function cheama() {
    try {
      await cheamaOspatar(vizitaId);
      setText(t('Ospătar anunțat'));
    } catch {
      setText(t('Încearcă din nou'));
    }
    setTimeout(() => setText(t('Cheamă ospătarul')), 30000);
  }

  return (
    <button type="button" className="buton-ospatar" onClick={cheama} disabled={text === t('Ospătar anunțat')}>
      {text}
    </button>
  );
}
