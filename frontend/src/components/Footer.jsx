import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Footer.module.scss';

export default function Footer() {
  const { openConsult } = useAuth();

  return (
    <footer className={styles.siteFooter}>
      <div className="container">
        <div className={styles.footerGrid}>
          <div className={styles.footerCol}>
            <Link to="/">
              <img src="/images/logo.svg" alt="TokarCompany" style={{ width: 200, marginBottom: 14 }} />
            </Link>
            <p style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 16 }}>
              TokarCompany - производственно-строительная компания
            </p>
            <div className="messenger-icons">
              <a href="https://t.me/" target="_blank" rel="noreferrer" className="messenger-btn">
                <img src="/images/icon-tg.svg" alt="Telegram" />
              </a>
              <a
                href="https://wa.me/74951755630"
                target="_blank"
                rel="noreferrer"
                className="messenger-btn"
              >
                <img src="/images/icon-wa.svg" alt="WhatsApp" />
              </a>
              <a href="viber://chat?number=%2B74951755630" className="messenger-btn viber">
                <img src="/images/icon-viber.svg" alt="Viber" />
              </a>
            </div>
          </div>

          <div className={styles.footerCol}>
            <h4>Жилое</h4>
            <ul className={styles.footerLinks}>
              <li>
                <Link to="/catalog?category=residential&subcategory=doma-profilirovannyi-brus">
                  Дома из профилированного бруса
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=residential&subcategory=doma-ocilindrovannyi-brus">
                  Дома из оцилиндрованного бруса
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=residential&subcategory=karkasnye-doma">
                  Каркасные дома
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=residential&subcategory=doma-iz-bloka">
                  Дома из блока
                </Link>
              </li>
            </ul>
          </div>

          <div className={styles.footerCol}>
            <h4>Коммерческое</h4>
            <ul className={styles.footerLinks}>
              <li>
                <Link to="/catalog?category=commercial&subcategory=bazy-otdyha">Базы отдыха</Link>
              </li>
              <li>
                <Link to="/catalog?category=commercial&subcategory=gostinicy">Гостиницы</Link>
              </li>
              <li>
                <Link to="/catalog?category=commercial&subcategory=restorany">Рестораны</Link>
              </li>
              <li>
                <Link to="/catalog?category=commercial&subcategory=kafe">Кафе</Link>
              </li>
              <li>
                <Link to="/catalog?category=commercial&subcategory=magaziny">Магазины</Link>
              </li>
            </ul>
          </div>

          <div className={styles.footerCol}>
            <h4>Садовое и разделы</h4>
            <ul className={styles.footerLinks}>
              <li>
                <Link to="/catalog?category=garden&subcategory=derevyannye-bani">
                  Деревянные бани
                </Link>
              </li>
              <li>
                <Link to="/catalog?category=garden&subcategory=besedki">Беседки и альтанки</Link>
              </li>
              <li>
                <Link to="/about">О компании</Link>
              </li>
              <li>
                <Link to="/works">Наши работы</Link>
              </li>
              <li>
                <Link to="/contacts">Контакты</Link>
              </li>
            </ul>
          </div>

          <div className={styles.footerCol}>
            <h4>Связаться с нами</h4>
            <a
              href="tel:+74951755630"
              style={{ display: 'block', fontWeight: 700, fontSize: 18, marginBottom: 6 }}
            >
              +7 (495) 175-56-30
            </a>
            <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 16 }}>
              с 09:00 до 18:00 (пн-вс)
            </p>
            <button
              type="button"
              className="btn-primary"
              style={{ padding: '12px 20px', fontSize: 13 }}
              onClick={() => openConsult('Обратный звонок из подвала')}
            >
              Заказать звонок
            </button>
          </div>
        </div>

        <div className={styles.footerBottom}>
          © 2020–2026. Все права защищены. TokarCompany — Производственно-строительная компания.
          Информация, представленная на сайте, не является публичной офертой.
        </div>
      </div>
    </footer>
  );
}
