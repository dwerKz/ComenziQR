import { createContext, useContext, useState } from 'react';

const AdminAuthContext = createContext(null);
const CHEIE_TOKEN = 'admin_token';

export function AdminAuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem(CHEIE_TOKEN));

  function autentifica(tokenNou) {
    localStorage.setItem(CHEIE_TOKEN, tokenNou);
    setToken(tokenNou);
  }

  function delogheaza() {
    localStorage.removeItem(CHEIE_TOKEN);
    setToken(null);
  }

  return (
    <AdminAuthContext.Provider value={{ token, autentifica, delogheaza }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}
