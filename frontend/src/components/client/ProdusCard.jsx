import { t } from '../../utils/i18n.js';
export default function ProdusCard({ produs, onSelect }) {
  return (
    <article
      className={'produs' + (produs.disponibil ? '' : ' produs-indisponibil')}
      onClick={() => onSelect(produs)}
    >
      {produs.imagineUrl && <img className="produs-mini" src={produs.imagineUrl} alt="" />}
      <div className="produs-titlu">
        <h3>{produs.nume}</h3>
        <span className="produs-pret">{produs.pretIntreg && <s>{Number(produs.pretIntreg).toFixed(2)} </s>}{Number(produs.pret).toFixed(2)} lei</span>
      </div>
      {produs.descriere && <p className="produs-descriere">{produs.descriere}</p>}
      {produs.alergeni && <p className="produs-alergeni">{t('Alergeni:')} {produs.alergeni}</p>}
      {!produs.disponibil && <span className="eticheta-indisponibil">{t('Indisponibil momentan')}</span>}
    </article>
  );
}
