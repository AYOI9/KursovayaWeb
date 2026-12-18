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

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Консультация по проекту');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    apiRequest('/company')
      .then((data) => setCompany(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setName((p) => p || user.name || '');
      setEmail((p) => p || user.email || '');
      setPhone((p) => p || user.phone || '');
    }
  }, [user]);

  const contacts = company.contacts || [];
  const requisites = company.requisites || [];
  const getVal = (key, fallback = '') =>
    contacts.find((c) => c.info_key === key)?.value || fallback;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess('');
    setError('');
    setSubmitting(true);
    try {
      await apiRequest('/consultations', {
        method: 'POST',
        body: JSON.stringify({
          name,
          phone,
          email,
          subject,
          message,
          source: 'contacts_form',
        }),
      });
      setSuccess('Сообщение отправлено и сохранено в базе! Мы ответим вам в ближайшее время.');
      setMessage('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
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
                Связаться с компанией TokarMebel вы сможете с помощью одного из этих способов:
              </h2>

              <div className={`card-surface ${styles.contactCard}`}>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Телефоны:</h3>
                <p style={{ fontSize: 15, marginBottom: 4 }}>
                  Отдел продаж: <b>{getVal('phone_sales', '+7 (926) 188-55-66')}</b>
                </p>
                <p style={{ fontSize: 15 }}>
                  Отдел логистики: <b>{getVal('phone_logistics', '+7 (916) 704-37-77')}</b>
                </p>
              </div>

              <div className={`card-surface ${styles.contactCard}`}>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>Почта:</h3>
                <p style={{ fontSize: 15, marginBottom: 4 }}>
                  Отдел продаж: <b>{getVal('email_sales', 'sales.tokarmebel@gmail.com')}</b>
                </p>
                <p style={{ fontSize: 15 }}>
                  Отдел логистики: <b>{getVal('email_logistics', 'logistics.tokarmebel@gmail.com')}</b>
                </p>
              </div>

              <div className={`card-surface ${styles.contactCard}`}>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10 }}>График работы:</h3>
                <p style={{ fontSize: 15, marginBottom: 4 }}>
                  Пн. - Пт.: <b>{getVal('schedule_weekdays', 'с 9:00 до 18:00')}</b>
                </p>
                <p style={{ fontSize: 15, marginBottom: 10 }}>
                  Сб. - Вс.: <b>{getVal('schedule_weekend', 'Выходной')}</b>
                </p>
                <p style={{ fontSize: 14, color: 'var(--text-muted)' }}>
                  Адрес офиса:{' '}
                  {getVal('address', 'Россия, г. Москва, Ленинградский проспект, д. 47, ТЦ «Стиль»')}
                </p>
              </div>
            </div>

            <div>
              <div className="card-surface form-box" style={{ marginBottom: 24 }}>
                <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
                  Задайте вопрос или закажите консультацию
                </h2>
                <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 20 }}>
                  Поля отправляются напрямую на сервер Express и сохраняются в PostgreSQL.
                </p>

                {success && <div className="alert-success">{success}</div>}
                {error && <div className="alert-error">{error}</div>}

                <form onSubmit={handleSubmit}>
                  <div className="form-grid">
                    <div className="form-field">
                      <label htmlFor="contact-name">Name / Имя *</label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        placeholder="Введите ваше имя"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="contact-email">Email *</label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        placeholder="example@mail.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="form-grid">
                    <div className="form-field">
                      <label htmlFor="contact-phone">Телефон *</label>
                      <input
                        id="contact-phone"
                        type="tel"
                        required
                        placeholder="+7 (9XX) XXX-XX-XX"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                      />
                    </div>
                    <div className="form-field">
                      <label htmlFor="contact-subject">Тема обращения</label>
                      <select
                        id="contact-subject"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                      >
                        <option value="Консультация по проекту">Консультация по проекту</option>
                        <option value="Индивидуальный 3D-макет">Индивидуальный 3D-макет</option>
                        <option value="Расчет доставки и монтажа">Расчет доставки и монтажа</option>
                        <option value="Сотрудничество">Сотрудничество</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-field">
                    <label htmlFor="contact-msg">Сообщение *</label>
                    <textarea
                      id="contact-msg"
                      rows={4}
                      required
                      placeholder="Напишите ваш вопрос..."
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                    />
                  </div>

                  <button type="submit" className="btn-primary" disabled={submitting}>
                    {submitting ? 'Отправка...' : 'Send Message / Отправить'}
                  </button>
                </form>
              </div>

              <div className="card-surface" style={{ overflow: 'hidden', height: 280 }}>
                <iframe
                  title="Карта офиса TokarMebel"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  loading="lazy"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=37.50%2C55.78%2C37.56%2C55.82&layer=mapnik"
                />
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
                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                  {req.label}
                </div>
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
