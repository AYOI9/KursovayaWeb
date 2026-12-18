import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, formatPrice } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [consultModalOpen, setConsultModalOpen] = useState(false);
  const [consultSubject, setConsultSubject] = useState('');

  useEffect(() => {
    if (!localStorage.getItem('tokar_token')) return;
    apiRequest('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => localStorage.removeItem('tokar_token'));
  }, []);

  const authAction = async (path, body) => {
    const res = await apiRequest(path, { method: 'POST', body: JSON.stringify(body) });
    localStorage.setItem('tokar_token', res.token);
    setUser(res.user);
    setAuthModalOpen(false);
    return res.user;
  };

  const login = (email, password) => authAction('/auth/login', { email, password });
  const register = (payload) => authAction('/auth/register', payload);
  const logout = () => {
    localStorage.removeItem('tokar_token');
    setUser(null);
  };

  const openConsult = (subject = '') => {
    setConsultSubject(subject);
    setConsultModalOpen(true);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        register,
        logout,
        authModalOpen,
        setAuthModalOpen,
        consultModalOpen,
        setConsultModalOpen,
        consultSubject,
        openConsult,
        formatMoney: formatPrice,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return (
    useContext(AuthContext) || {
      user: null,
      authModalOpen: false,
      consultModalOpen: false,
      setAuthModalOpen: () => {},
      setConsultModalOpen: () => {},
      openConsult: () => {},
      formatMoney: formatPrice,
    }
  );
}
