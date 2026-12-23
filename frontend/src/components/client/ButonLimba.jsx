import { limba, schimbaLimba } from '../../utils/i18n.js';

export default function ButonLimba() {
  return (
    <button type="button" className="buton-limba" onClick={schimbaLimba}>
      {limba() === 'en' ? 'RO' : 'EN'}
    </button>
  );
}
