import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [err, setErr] = useState('');

  if (!authModalOpen) return null;

  const setField = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErr('');
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form);
      setForm({ name: '', email: '', phone: '', password: '' });
    } catch (error) {
      setErr(error.message);
    }
  };

  return (
    <div className="modal-backdrop" onClick={() => setAuthModalOpen(false)}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={() => setAuthModalOpen(false)}>×</button>

        <div className="tabs-row" style={{ marginBottom: 22 }}>
          <button type="button" className={`tab-btn ${mode === 'login' ? 'active' : ''}`} onClick={() => { setMode('login'); setErr(''); }}>
            Вход
          </button>
          <button type="button" className={`tab-btn ${mode === 'register' ? 'active' : ''}`} onClick={() => { setMode('register'); setErr(''); }}>
            Регистрация
          </button>
        </div>

        <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>
          {mode === 'login' ? 'Личный кабинет TokarMebel' : 'Создание аккаунта'}
        </h2>

        {err && <div className="alert-error">{err}</div>}

        <form onSubmit={handleSubmit}>
          {mode === 'register' && (
            <>
              <div className="form-field">
                <label>Имя *</label>
                <input type="text" required placeholder="Иван Петров" value={form.name} onChange={setField('name')} />
              </div>
              <div className="form-field">
                <label>Телефон</label>
                <input type="tel" placeholder="+7 (9XX) XXX-XX-XX" value={form.phone} onChange={setField('phone')} />
              </div>
            </>
          )}
          <div className="form-field">
            <label>Email *</label>
            <input type="email" required placeholder="user@tokarmebel.com" value={form.email} onChange={setField('email')} />
          </div>
          <div className="form-field">
            <label>Пароль *</label>
            <input type="password" required minLength={4} placeholder="Минимум 4 символа" value={form.password} onChange={setField('password')} />
          </div>
          <button type="submit" className="btn-primary" style={{ width: '100%' }}>
            {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>

        {mode === 'login' && (
          <p style={{ marginTop: 14, fontSize: 12, color: 'var(--text-muted)' }}>
            Демо: <b>user@tokarmebel.com</b> / <code>user123</code> или админ <b>admin@tokarmebel.com</b> / <code>admin123</code>
          </p>
        )}
      </div>
    </div>
  );
}
