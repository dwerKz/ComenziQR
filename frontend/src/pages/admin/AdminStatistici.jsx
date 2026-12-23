import { useEffect, useState } from 'react';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import { getStatistici } from '../../api/adminClient.js';

export default function AdminStatistici() {
  const { token } = useAdminAuth();
  const [date, setDate] = useState(null);
  const [eroare, setEroare] = useState('');

  useEffect(() => {
    getStatistici(token).then(setDate).catch((e) => setEroare(e.message));
  }, [token]);

  if (eroare) return <p className="stare-mesaj stare-eroare">{eroare}</p>;
  if (!date) return <p className="stare-mesaj">Se încarcă...</p>;

  return (
    <div className="statistici">
      <h2>Valoarea comenzilor pe zi</h2>
      <table>
        <tbody>
          {date.zile.map((z) => (
            <tr key={z.zi}>
              <td>{z.zi}</td>
              <td>{z.valoare.toFixed(2)} lei</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Cele mai comandate, ultimele 30 de zile</h2>
      <table>
        <thead>
          <tr>
            <th>Produs</th>
            <th>Porții</th>
            <th>Notă medie</th>
          </tr>
        </thead>
        <tbody>
          {date.top.map((p) => (
            <tr key={p.nume}>
              <td>{p.nume}</td>
              <td>{p.cantitate}</td>
              <td>{p.nota ? p.nota.toFixed(1) : '-'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
