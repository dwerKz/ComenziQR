import { Routes, Route, Outlet } from 'react-router-dom';
import PaginaMasa from './pages/client/PaginaMasa.jsx';
import PaginaFaraMasa from './pages/client/PaginaFaraMasa.jsx';
import PaginaLoginAdmin from './pages/admin/PaginaLoginAdmin.jsx';
import PaginaAdmin from './pages/admin/PaginaAdmin.jsx';
import { AdminAuthProvider } from './context/AdminAuthContext.jsx';
import { ModalProvider } from './context/ModalContext.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/masa/:id" element={<PaginaMasa />} />
      <Route
        element={
          <AdminAuthProvider>
            <ModalProvider>
              <Outlet />
            </ModalProvider>
          </AdminAuthProvider>
        }
      >
        <Route path="/admin/login" element={<PaginaLoginAdmin />} />
        <Route path="/admin/*" element={<PaginaAdmin />} />
      </Route>
      <Route path="*" element={<PaginaFaraMasa />} />
    </Routes>
  );
}
