import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, phone, password });
      }
      setName('');
      setEmail('');
      setPhone('');
      setPassword('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={() => setAuthModalOpen(false)}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className="modal-close"
          onClick={() => setAuthModalOpen(false)}
          aria-label="Закрыть"
        >
          ×
        </button>

        <div className="tabs-row" style={{ marginBottom: 22 }}>
          <button
            type="button"
            className={`tab-btn ${mode === 'login' ? 'active' : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Вход
          </button>
          <button
            type="button"
            className={`tab-btn ${mode === 'register' ? 'active' : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Регистрация
          </button>
        </div>

        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>
          {mode === 'login' ? 'Личный кабинет TokarMebel' : 'Создание аккаунта'}
        </h2>

        {error && <div className="alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="form-field">
                <label htmlFor="auth-name">Имя *</label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  placeholder="Иван Петров"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label htmlFor="auth-phone">Телефон</label>
                <input
                  id="auth-phone"
                  type="tel"
                  placeholder="+7 (9XX) XXX-XX-XX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="form-field">
            <label htmlFor="auth-email">Email *</label>
            <input
              id="auth-email"
              type="email"
              required
              placeholder="user@tokarmebel.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="form-field">
            <label htmlFor="auth-password">Пароль *</label>
            <input
              id="auth-password"
              type="password"
              required
              minLength={4}
              placeholder="Минимум 4 символа"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Подождите...' : mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>

        {mode === 'login' && (
          <p style={{ marginTop: 14, fontSize: 12, color: 'var(--text-muted)' }}>
            Демо: <b>user@tokarmebel.com</b> / <code>user123</code> или админ{' '}
            <b>admin@tokarmebel.com</b> / <code>admin123</code>
          </p>
        )}
      </div>
    </div>
  );
}
