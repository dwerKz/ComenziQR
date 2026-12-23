import { t } from '../../utils/i18n.js';
export default function PaginaFaraMasa() {
  return (
    <div className="ecran-fara-masa">
      <h1>{t('Scanează codul QR de pe masă')}</h1>
      <p className="nota-info">
        {t('Meniul și comanda sunt legate de masa la care stai. Deschide aplicația scanând codul QR aflat pe masă, nu direct din acest link.')}
      </p>
    </div>
  );
}
