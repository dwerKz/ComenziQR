import { Navigate, Route, Routes, Link, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import AlerteNota from '../../components/admin/AlerteNota.jsx';
import AdminMeniu from './AdminMeniu.jsx';
import AdminComenzi from './AdminComenzi.jsx';
import AdminMese from './AdminMese.jsx';
import AdminStatistici from './AdminStatistici.jsx';

export default function PaginaAdmin() {
  const { token, delogheaza } = useAdminAuth();
  const navigate = useNavigate();

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  // Rolul din token decide doar ce se vede; accesul îl verifică serverul
  const { rol } = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));

  function iesire() {
    delogheaza();
    navigate('/admin/login');
  }

  return (
    <div className="layout-admin">
      <header className="antet-admin">
        <span className="antet-admin-titlu">Panou administrare</span>
        <nav className="nav-admin">
          <Link to="/admin/comenzi">Comenzi</Link>
          {rol === 'admin' && <Link to="/admin/meniu">Meniu</Link>}
          {rol !== 'bucatar' && <Link to="/admin/mese">Mese</Link>}
          {rol === 'admin' && <Link to="/admin/statistici">Statistici</Link>}
        </nav>
        <button className="buton-iesire" onClick={iesire}>
          Ieși din cont
        </button>
      </header>

      {rol !== 'bucatar' && <AlerteNota token={token} />}

      <main className="continut-admin">
        <Routes>
          <Route path="comenzi" element={<AdminComenzi />} />
          <Route path="meniu" element={<AdminMeniu />} />
          <Route path="mese" element={<AdminMese />} />
          <Route path="statistici" element={<AdminStatistici />} />
          <Route path="*" element={<Navigate to="comenzi" replace />} />
        </Routes>
      </main>
    </div>
  );
}
