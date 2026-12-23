import ButonLimba from './ButonLimba.jsx';
import { t } from '../../utils/i18n.js';
export default function AntetMasa({ masa }) {
  return <div className="antet-masa">{t('Masa')} {masa.numar}<ButonLimba /></div>;
}
