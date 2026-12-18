import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Header.module.scss';

export default function Header() {
  const { user, setAuthModalOpen, openConsult } = useAuth();
  const navigate = useNavigate();

  return (
    <header className={styles.siteHeader}>
      <div className="container">
        <div className={styles.headerTop}>
          <div className={styles.headerBrand}>
            <Link to="/" aria-label="TokarMebel на главную">
              <img src="/images/logo.svg" alt="TokarCompany" className={styles.headerLogo} />
            </Link>
            <p className={styles.headerTagline}>
              TokarCompany - производственно-строительная компания
            </p>
          </div>

          <div className={styles.headerMessengers}>
            <span className={styles.headerMessengersLabel}>Связаться напрямую:</span>
            <div className="messenger-icons">
              <a
                href="https://t.me/"
                target="_blank"
                rel="noreferrer"
                className="messenger-btn"
                title="Telegram"
              >
                <img src="/images/icon-tg.svg" alt="Telegram" />
              </a>
              <a
                href="https://wa.me/74951755630"
                target="_blank"
                rel="noreferrer"
                className="messenger-btn"
                title="WhatsApp"
              >
                <img src="/images/icon-wa.svg" alt="WhatsApp" />
              </a>
              <a
                href="viber://chat?number=%2B74951755630"
                className="messenger-btn viber"
                title="Viber"
              >
                <img src="/images/icon-viber.svg" alt="Viber" />
              </a>
            </div>
          </div>

          <div className={styles.headerPhoneBlock}>
            <div className={styles.headerPhoneInfo}>
              <a href="tel:+74951755630" className={styles.headerPhoneNum}>
                +7 (495) 175-56-30
              </a>
              <span className={styles.headerPhoneHours}>с 09:00 до 18:00 (пн-вс)</span>
            </div>

            <div className={styles.headerCallbackCol}>
              <button
                type="button"
                className={`btn-primary ${styles.headerCallbackBtn}`}
                onClick={() => openConsult('Обратный звонок из шапки')}
              >
                Заказать звонок
              </button>
              <span className={styles.headerFreeNote}>Бесплатно по России</span>
            </div>
          </div>

          <div className={styles.headerRightUtils}>
            {user ? (
              <button
                type="button"
                className={styles.authChip}
                onClick={() => navigate('/profile')}
              >
                <span>{user.name}</span>
              </button>
            ) : (
              <button
                type="button"
                className={styles.authChip}
                onClick={() => setAuthModalOpen(true)}
              >
                Войти
              </button>
            )}
          </div>
        </div>

        <nav className={styles.headerNavRow} aria-label="Основная навигация">
          <div className={styles.brownNavPill}>
            <Link to="/catalog?category=residential" className={styles.brownNavLink}>
              Жилое
            </Link>
            <Link to="/catalog?category=commercial" className={styles.brownNavLink}>
              Коммерческое
            </Link>
            <Link to="/catalog?category=garden" className={styles.brownNavLink}>
              Садовое
            </Link>
          </div>

          <div className={styles.secondaryNav}>
            <NavLink to="/about">О компании</NavLink>
            <NavLink to="/works">Наши работы</NavLink>
            <NavLink to="/contacts">Контакты</NavLink>
          </div>
        </nav>
      </div>
    </header>
  );
}
