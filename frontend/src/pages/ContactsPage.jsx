import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import FaqSection from '../components/FaqSection';
import ArticlesSection from '../components/ArticlesSection';
import styles from './ContactsPage.module.scss';
import shared from '../styles/sharedBlocks.module.scss';

export default function ContactsPage() {
  const { user } = useAuth();
  const [company, setCompany] = useState({});
  const [form, setForm] = useState({ name: '', email: '', phone: '', subject: 'Консультация по проекту', message: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    apiRequest('/company').then(setCompany).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setForm((p) => ({ ...p, name: p.name || user.name || '', email: p.email || user.email || '', phone: p.phone || user.phone || '' }));
    }
  }, [user]);

  const contacts = company.contacts || [];
  const requisites = company.requisites || [];
  const getVal = (key, fallback = '') => contacts.find((c) => c.info_key === key)?.value || fallback;
  const setField = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/consultations', { method: 'POST', body: JSON.stringify({ ...form, source: 'contacts_form' }) });
      setMsg({ type: 'success', text: 'Сообщение отправлено и сохранено в базе!' });
      setForm((p) => ({ ...p, message: '' }));
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <>
      <section className="section" style={{ paddingTop: 28 }}>
        <div className="container">
          <div className="breadcrumbs">
            <Link to="/">Главная страница</Link>
            <span>›</span>
            <span>Контакты</span>
          </div>

          <h1 className="section-title">Контакты TokarMebel</h1>

          <div className={shared.twoColGrid}>
            <div>
              <h2 style={{ fontSize: 24, fontWeight: 500, marginBottom: 20 }}>
                Связаться с компанией TokarMebel вы сможете одним из этих способов:
              </h2>

              <div className={`card-surface ${styles.contactCard}`}>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Телефоны:</h3>
                <p>Отдел продаж: <b>{getVal('phone_sales', '+7 (926) 188-55-66')}</b></p>
                <p>Отдел логистики: <b>{getVal('phone_logistics', '+7 (916) 704-37-77')}</b></p>
              </div>

              <div className={`card-surface ${styles.contactCard}`}>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Почта:</h3>
                <p>Отдел продаж: <b>{getVal('email_sales', 'sales.tokarmebel@gmail.com')}</b></p>
                <p>Отдел логистики: <b>{getVal('email_logistics', 'logistics.tokarmebel@gmail.com')}</b></p>
              </div>

              <div className={`card-surface ${styles.contactCard}`}>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>График работы:</h3>
                <p>Пн. - Пт.: <b>{getVal('schedule_weekdays', 'с 9:00 до 18:00')}</b></p>
                <p style={{ marginBottom: 10 }}>Сб. - Вс.: <b>{getVal('schedule_weekend', 'Выходной')}</b></p>
                <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                  Адрес офиса: {getVal('address', 'Россия, г. Москва, Ленинградский проспект, д. 47, ТЦ «Стиль»')}
                </p>
              </div>
            </div>

            <div>
              <div className="card-surface form-box" style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 14 }}>Задайте вопрос или закажите консультацию</h2>

                {msg.text && <div className={msg.type === 'success' ? 'alert-success' : 'alert-error'}>{msg.text}</div>}

                <form onSubmit={handleSubmit}>
                  <div className="form-grid">
                    <div className="form-field"><label>Name / Имя *</label><input type="text" required placeholder="Введите ваше имя" value={form.name} onChange={setField('name')} /></div>
                    <div className="form-field"><label>Email *</label><input type="email" required placeholder="example@mail.com" value={form.email} onChange={setField('email')} /></div>
                  </div>
                  <div className="form-grid">
                    <div className="form-field"><label>Телефон *</label><input type="tel" required placeholder="+7 (9XX) XXX-XX-XX" value={form.phone} onChange={setField('phone')} /></div>
                    <div className="form-field">
                      <label>Тема обращения</label>
                      <select value={form.subject} onChange={setField('subject')}>
                        <option value="Консультация по проекту">Консультация по проекту</option>
                        <option value="Индивидуальный 3D-макет">Индивидуальный 3D-макет</option>
                        <option value="Расчет доставки и монтажа">Расчет доставки и монтажа</option>
                        <option value="Сотрудничество">Сотрудничество</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-field"><label>Сообщение *</label><textarea rows={4} required placeholder="Напишите ваш вопрос..." value={form.message} onChange={setField('message')} /></div>
                  <button type="submit" className="btn-primary">Send Message / Отправить</button>
                </form>
              </div>

              <div className="card-surface" style={{ overflow: 'hidden', height: 280 }}>
                <iframe title="Карта офиса TokarMebel" width="100%" height="100%" style={{ border: 0 }} loading="lazy" src="https://www.openstreetmap.org/export/embed.html?bbox=37.50%2C55.78%2C37.56%2C55.82&layer=mapnik" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <h2 className="section-title">Реквизиты компании:</h2>
          <div className={styles.requisitesGrid}>
            {requisites.map((req) => (
              <div className={`card-surface ${styles.requisiteItem}`} key={req.id}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>{req.label}</div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{req.value}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FaqSection />
      <ArticlesSection />
    </>
  );
}
