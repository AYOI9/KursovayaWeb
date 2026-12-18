import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import ArticlesSection from '../components/ArticlesSection';
import styles from './ContactsPage.module.scss';
import shared from '../styles/sharedBlocks.module.scss';

export default function ContactsPage() {
  const navigate = useNavigate();
  const { user, openConsult } = useAuth();
  const [company, setCompany] = useState({});
  const [form, setForm] = useState({ name: '', phone: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    apiRequest('/company').then(setCompany).catch(() => {});
  }, []);

  useEffect(() => {
    if (user) {
      setForm((p) => ({ ...p, name: p.name || user.name || '', phone: p.phone || user.phone || '' }));
    }
  }, [user]);

  const contacts = company.contacts || [];
  const requisites = company.requisites || [];
  const getVal = (key, fallback = '') => contacts.find((c) => c.info_key === key)?.value || fallback;

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/consultations', {
        method: 'POST',
        body: JSON.stringify({ ...form, subject: 'Консультация со страницы Контакты', source: 'contacts_form' }),
      });
      setMsg({ type: 'success', text: 'Заявка отправлена! Мы скоро свяжемся с вами.' });
      setForm((p) => ({ ...p, phone: '' }));
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    }
  };

  return (
    <>
      <section className="section section-white" style={{ paddingTop: 28 }}>
        <div className="container">
          <div className="breadcrumbs">
            <Link to="/">Главная страница</Link>
            <span>›</span>
            <span>Контакты</span>
          </div>

          <div className="page-top-bar">
            <h1 className="section-title" style={{ marginBottom: 0 }}>Контакты, как с нами связаться</h1>
            <button type="button" className="link-arrow" onClick={() => navigate(-1)}>
              <span className="link-arrow-circle">‹</span>
              <span>Вернуться назад</span>
            </button>
          </div>

          <div className={shared.twoColGrid}>
            <div>
              <h2 className={styles.leadTitle}>
                Связаться с компанией TokarMebel вы сможете с помощью одного из этих способов:
              </h2>

              <div className={styles.contactCard}>
                <div>
                  <h3>Телефоны:</h3>
                  <div className={styles.contactRows}>
                    <div><span>Отдел продаж:</span><b>{getVal('phone_sales', '+7 (926) 188-55-66')}</b></div>
                    <div><span>Отдел логистики:</span><b>{getVal('phone_logistics', '+7 (916) 704-37-77')}</b></div>
                  </div>
                  <a href="tel:+74951755630" className={styles.actionLink}>Позвонить компании</a>
                </div>
                <div className={styles.iconCircle}>☎</div>
              </div>

              <div className={styles.contactCard}>
                <div>
                  <h3>Почта:</h3>
                  <div className={styles.contactRows}>
                    <div><span>Отдел продаж:</span><b>{getVal('email_sales', 'sales.tokarmebel@gmail.com')}</b></div>
                    <div><span>Отдел логистики:</span><b>{getVal('email_logistics', 'logistics.tokarmebel@gmail.com')}</b></div>
                  </div>
                  <a href="mailto:sales.tokarmebel@gmail.com" className={styles.actionLink}>Написать на почту</a>
                </div>
                <div className={styles.iconCircle}>✉</div>
              </div>

              <div className={styles.contactCard}>
                <div>
                  <h3>График работы:</h3>
                  <div className={styles.contactRows}>
                    <div><span>Пн. - Пт.:</span><b>{getVal('schedule_weekdays', 'с 9:00 до 18:00')}</b></div>
                    <div><span>Сб. - Вс.:</span><b>{getVal('schedule_weekend', 'Выходной')}</b></div>
                  </div>
                  <a href="#office-map" className={styles.actionLink}>Посетить лично в офис</a>
                </div>
                <div className={styles.iconCircle}>◷</div>
              </div>

              <div className={styles.contactCard}>
                <div>
                  <h3>Мессенджеры:</h3>
                  <div className={styles.bigMessengers}>
                    <a href="https://t.me/" target="_blank" rel="noreferrer"><img src="/images/icon-tg.svg" alt="Telegram" /></a>
                    <a href="https://wa.me/74951755630" target="_blank" rel="noreferrer"><img src="/images/icon-wa.svg" alt="WhatsApp" /></a>
                    <a href="viber://chat?number=%2B74951755630" className={styles.viberBig}><img src="/images/icon-viber.svg" alt="Viber" /></a>
                  </div>
                  <button type="button" className={styles.actionLink} onClick={() => openConsult('Обращение через соцсети')}>
                    Написать в соцсети
                  </button>
                </div>
                <div className={styles.iconCircle}>💬</div>
              </div>

              <div className={styles.addressBlock}>
                <h3>Компания TokarMebel находится по адресу:</h3>
                <p>{getVal('address', 'Россия, г. Москва, Ленинградский проспект, д. 47, ТЦ «Стиль»')}</p>
                <a
                  href="https://yandex.ru/maps/?text=Москва%20Ленинградский%20проспект%2047"
                  target="_blank"
                  rel="noreferrer"
                  className={styles.actionLink}
                >
                  Проложить маршрут
                </a>
              </div>
            </div>

            <div>
              <div className={styles.consultCard}>
                <h2>Закажите консультацию, если сомневаетесь</h2>
                {msg.text && <div className={msg.type === 'success' ? 'alert-success' : 'alert-error'}>{msg.text}</div>}
                <form onSubmit={handleSubmit}>
                  <div className={styles.consultInputs}>
                    <input type="text" required placeholder="Введите имя" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    <input type="tel" required placeholder="+7 (9XX) XXX-XX-XX" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                  </div>
                  <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                    Получить точный расчет
                  </button>
                </form>
                <p className={styles.consentNote}>Отправляя данные, Вы соглашаетесь на обработку персональных данных</p>
              </div>

              <div id="office-map" className={styles.mapCard}>
                <img src="/images/contacts-map.jpg" alt="Карта офиса TokarMebel" />
                <div className={styles.mapPin}>
                  <svg width="44" height="56" viewBox="0 0 44 56" fill="none">
                    <path d="M22 0C9.85 0 0 9.85 0 22C0 38.5 22 56 22 56C22 56 44 38.5 44 22C44 9.85 34.15 0 22 0Z" fill="#CB8734" />
                    <circle cx="22" cy="22" r="9" fill="#FFFFFF" />
                  </svg>
                  <span className={styles.mapPinLabel}>TokarMebel · ТЦ «Стиль»</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Реквизиты компании:</h2>
          <div className={styles.requisitesGrid}>
            {requisites.map((req) => (
              <div className={styles.requisiteItem} key={req.id}>
                <div className={styles.reqIcon}>✓</div>
                <div>
                  <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>{req.label}</div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{req.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ArticlesSection />
    </>
  );
}
