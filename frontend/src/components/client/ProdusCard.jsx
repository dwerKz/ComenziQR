export default function ProdusCard({ produs, onSelect }) {
  return (
    <article
      className={'produs' + (produs.disponibil ? '' : ' produs-indisponibil')}
      onClick={() => onSelect(produs)}
    >
      <div className="produs-titlu">
        <h3>{produs.nume}</h3>
        <span className="produs-pret">{Number(produs.pret).toFixed(2)} lei</span>
      </div>
      {produs.descriere && <p className="produs-descriere">{produs.descriere}</p>}
      {produs.alergeni && <p className="produs-alergeni">Alergeni: {produs.alergeni}</p>}
      {!produs.disponibil && <span className="eticheta-indisponibil">Indisponibil momentan</span>}
    </article>
  );
}
