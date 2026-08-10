import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../../api/adminClient.js';
import { useAdminAuth } from '../../context/AdminAuthContext.jsx';

export default function PaginaLoginAdmin() {
  const { autentifica } = useAdminAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [parola, setParola] = useState('');
  const [eroare, setEroare] = useState(null);
  const [seTrimite, setSeTrimite] = useState(false);

  async function trimite(e) {
    e.preventDefault();
    setSeTrimite(true);
    setEroare(null);
    try {
      const { token } = await login(email, parola);
      autentifica(token);
      navigate('/admin/meniu');
    } catch {
      setEroare('Email sau parolă incorectă.');
    } finally {
      setSeTrimite(false);
    }
  }

  return (
    <div className="ecran-login-admin">
      <form onSubmit={trimite}>
        <h1>Autentificare admin</h1>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Parolă"
          value={parola}
          onChange={(e) => setParola(e.target.value)}
          required
        />
        {eroare && <p className="stare-mesaj stare-eroare">{eroare}</p>}
        <button className="buton-principal" type="submit" disabled={seTrimite}>
          {seTrimite ? 'Se conectează...' : 'Conectare'}
        </button>
      </form>
    </div>
  );
}
