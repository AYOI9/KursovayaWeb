import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import styles from './ProfilePage.module.scss';
import shared from '../styles/sharedBlocks.module.scss';

export default function ProfilePage() {
  const { user, logout, setAuthModalOpen, formatMoney } = useAuth();
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [msg, setMsg] = useState('');
  const [newBld, setNewBld] = useState({ category_id: '1', title: '', price: '2900000', area_sqm: '120' });

  const loadProfile = () => apiRequest('/auth/me').then(setData).catch(() => setData(null));

  useEffect(() => {
    if (!user) return;
    loadProfile();
    if (user.role === 'admin') {
      Promise.all([apiRequest('/categories'), apiRequest('/buildings?limit=50')])
        .then(([cats, blds]) => { setCategories(cats); setBuildings(blds.items); })
        .catch(() => {});
    }
  }, [user]);

  if (!user) {
    return (
      <section className="section">
        <div className="container">
          <div className="card-surface" style={{ padding: 48, textAlign: 'center', maxWidth: 520, margin: '0 auto' }}>
            <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 12 }}>Личный кабинет</h1>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', marginBottom: 24 }}>
              Войдите или зарегистрируйтесь, чтобы видеть свои заявки и расчёты проектов.
            </p>
            <button type="button" className="btn-primary" onClick={() => setAuthModalOpen(true)}>
              Войти / Зарегистрироваться
            </button>
          </div>
        </div>
      </section>
    );
  }

  const updateStatus = async (id, status) => {
    await apiRequest(`/consultations/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) });
    loadProfile();
  };

  const addBuilding = async (e) => {
    e.preventDefault();
    const created = await apiRequest('/buildings', { method: 'POST', body: JSON.stringify(newBld) });
    setBuildings((prev) => [created, ...prev]);
    setNewBld((p) => ({ ...p, title: '' }));
    setMsg(`Проект «${created.title}» добавлен!`);
  };

  const deleteBuilding = async (id) => {
    await apiRequest(`/buildings/${id}`, { method: 'DELETE' });
    setBuildings((prev) => prev.filter((b) => b.id !== id));
  };

  return (
    <section className="section" style={{ paddingTop: 28 }}>
      <div className="container">
        <div className="page-top-bar">
          <div>
            <div className="breadcrumbs"><Link to="/">Главная страница</Link><span>›</span><span>Личный кабинет</span></div>
            <h1 className="section-title" style={{ marginBottom: 0 }}>
              {user.name} ({user.role === 'admin' ? 'Администратор' : 'Клиент'})
            </h1>
          </div>
          <button type="button" className="btn-outline" onClick={logout}>Выйти из аккаунта</button>
        </div>

        <div className="card-surface" style={{ padding: 26, marginBottom: 32 }}>
          <b>Email:</b> {user.email} &nbsp;|&nbsp; <b>Телефон:</b> {user.phone || 'не указан'}
        </div>

        {msg && <div className="alert-success">{msg}</div>}

        <div className={shared.twoColGrid} style={{ marginBottom: 40 }}>
          <div className="card-surface" style={{ padding: 28 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 18 }}>
              {user.role === 'admin' ? 'Все заявки на консультацию' : 'Мои заявки'}
            </h2>
            <div className={styles.listStack}>
              {data?.consultations?.map((c) => (
                <div key={c.id} className={styles.listItem}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <b>{c.subject || 'Консультация'}</b>
                    <span style={{ color: 'var(--amber)', fontWeight: 700 }}>{c.status}</span>
                  </div>
                  <div>{c.name} · {c.phone || c.email}</div>
                  {c.message && <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>{c.message}</div>}
                  {user.role === 'admin' && (
                    <div style={{ marginTop: 10, display: 'flex', gap: 8 }}>
                      {['new', 'in_progress', 'done'].map((st) => (
                        <button key={st} type="button" className={`tab-btn ${c.status === st ? 'active' : ''}`} style={{ padding: '4px 10px', fontSize: 11 }} onClick={() => updateStatus(c.id, st)}>
                          {st}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="card-surface" style={{ padding: 28 }}>
            <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 18 }}>
              {user.role === 'admin' ? 'Все заказы расчётов' : 'Мои расчёты проектов'}
            </h2>
            <div className={styles.listStack}>
              {data?.orders?.map((o) => (
                <div key={o.id} className={styles.listItem}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                    <b>{o.building_title}</b>
                    <b style={{ color: 'var(--amber)' }}>{formatMoney(o.total_price)}</b>
                  </div>
                  <div>{o.customer_name} · {o.phone}</div>
                  {o.comment && <div style={{ color: 'var(--text-muted)', marginTop: 4 }}>{o.comment}</div>}
                </div>
              ))}
            </div>
          </div>
        </div>

        {user.role === 'admin' && (
          <div className="card-surface" style={{ padding: 32 }}>
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 18 }}>Панель администратора</h2>
            <form onSubmit={addBuilding} style={{ marginBottom: 28 }}>
              <div className="form-grid">
                <div className="form-field">
                  <label>Категория</label>
                  <select value={newBld.category_id} onChange={(e) => setNewBld({ ...newBld, category_id: e.target.value })}>
                    {categories.map((c) => <option key={c.id} value={c.id}>{c.title}</option>)}
                  </select>
                </div>
                <div className="form-field"><label>Название проекта *</label><input type="text" required placeholder="Вариант ST-88 «Nordic»" value={newBld.title} onChange={(e) => setNewBld({ ...newBld, title: e.target.value })} /></div>
                <div className="form-field"><label>Цена (₽) *</label><input type="number" required value={newBld.price} onChange={(e) => setNewBld({ ...newBld, price: e.target.value })} /></div>
                <div className="form-field"><label>Площадь (м²) *</label><input type="number" required value={newBld.area_sqm} onChange={(e) => setNewBld({ ...newBld, area_sqm: e.target.value })} /></div>
              </div>
              <button type="submit" className="btn-primary">Добавить проект</button>
            </form>

            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>Объекты в БД ({buildings.length})</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {buildings.map((b) => (
                <div key={b.id} className={styles.buildingRow}>
                  <span><b>{b.title}</b> ({b.category_title}, {Number(b.area_sqm)} м², {formatMoney(b.price)})</span>
                  <button type="button" className="btn-outline" style={{ padding: '6px 12px', fontSize: 12 }} onClick={() => deleteBuilding(b.id)}>Удалить</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
