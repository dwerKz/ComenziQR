import { useCos } from '../../context/CosContext.jsx';

export default function BaraCos({ onDeschide }) {
  const { numarArticole, total } = useCos();

  if (numarArticole === 0) return null;

  return (
    <button className="bara-cos" onClick={onDeschide}>
      <span className="bara-cos-numar">{numarArticole}</span>
      <span>Vezi coșul</span>
      <span>{total.toFixed(2)} lei</span>
    </button>
  );
}
