import { Navigate, Route, Routes, Link, useNavigate } from 'react-router-dom';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';
import AdminMeniu from './AdminMeniu.jsx';
import AdminComenzi from './AdminComenzi.jsx';
import AdminMese from './AdminMese.jsx';

export default function PaginaAdmin() {
  const { token, delogheaza } = useAdminAuth();
  const navigate = useNavigate();

  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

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
          <Link to="/admin/meniu">Meniu</Link>
          <Link to="/admin/mese">Mese</Link>
        </nav>
        <button className="buton-iesire" onClick={iesire}>
          Ieși din cont
        </button>
      </header>

      <main className="continut-admin">
        <Routes>
          <Route path="comenzi" element={<AdminComenzi />} />
          <Route path="meniu" element={<AdminMeniu />} />
          <Route path="mese" element={<AdminMese />} />
          <Route path="*" element={<Navigate to="comenzi" replace />} />
        </Routes>
      </main>
    </div>
  );
}
