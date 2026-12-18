import { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, formatPrice } from '../api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [consultModalOpen, setConsultModalOpen] = useState(false);
  const [consultSubject, setConsultSubject] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('tokar_token');
    if (!token) {
      setLoading(false);
      return;
    }
    apiRequest('/auth/me')
      .then((res) => setUser(res.user))
      .catch(() => {
        localStorage.removeItem('tokar_token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const formatMoney = (amountRub) => formatPrice(amountRub);

  const login = async (email, password) => {
    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    localStorage.setItem('tokar_token', res.token);
    setUser(res.user);
    setAuthModalOpen(false);
    return res.user;
  };

  const register = async (payload) => {
    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    localStorage.setItem('tokar_token', res.token);
    setUser(res.user);
    setAuthModalOpen(false);
    return res.user;
  };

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
        loading,
        login,
        register,
        logout,
        authModalOpen,
        setAuthModalOpen,
        consultModalOpen,
        setConsultModalOpen,
        consultSubject,
        openConsult,
        formatMoney,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  return (
    ctx || {
      user: null,
      loading: false,
      login: async () => {},
      register: async () => {},
      logout: () => {},
      authModalOpen: false,
      setAuthModalOpen: () => {},
      consultModalOpen: false,
      setConsultModalOpen: () => {},
      consultSubject: '',
      openConsult: () => {},
      formatMoney: (v) => formatPrice(v),
    }
  );
}
