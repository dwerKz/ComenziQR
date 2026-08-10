export default function Incarcare({ text = 'Se încarcă...' }) {
  return (
    <div className="incarcare">
      <span className="spinner" />
      <span>{text}</span>
    </div>
  );
}
