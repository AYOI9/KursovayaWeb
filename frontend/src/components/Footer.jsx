import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import styles from './Footer.module.scss';

export default function Footer() {
  const { openConsult } = useAuth();

  return (
    <footer className={styles.siteFooter}>
      <div className="container">
        <div className={styles.footerTopRow}>
          <div className={styles.footerBrownPill}>
            <Link to="/catalog?category=residential" className={styles.footerPillLink}>
              Жилое
            </Link>
            <Link to="/catalog?category=commercial" className={styles.footerPillLink}>
              Коммерческое
            </Link>
            <Link to="/catalog?category=garden" className={styles.footerPillLink}>
              Садовое
            </Link>
          </div>

          <div className={styles.footerTopLinks}>
            <Link to="/about">О компании</Link>
            <Link to="/works">Наши работы</Link>
            <Link to="/contacts">Контакты</Link>
          </div>

          <button
            type="button"
            className={`btn-primary ${styles.footerTopBtn}`}
            onClick={() => openConsult('Обратный звонок из подвала')}
          >
            Заказать звонок
          </button>
        </div>

        <div className={styles.footerGrid}>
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
            <h4>Садовое</h4>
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
                <Link to="/catalog?category=garden&subcategory=garazhi">Гаражи</Link>
              </li>
              <li>
                <Link to="/catalog?category=garden&subcategory=kuhni">Садовые кухни</Link>
              </li>
              <li>
                <Link to="/catalog?category=garden&subcategory=mangal-zony">
                  Мангальные зоны и барбекю
                </Link>
              </li>
            </ul>
          </div>

          <div className={styles.footerBrandCol}>
            <div className={styles.footerBrandRow}>
              <Link to="/">
                <img src="/images/logo.svg" alt="TokarCompany" className={styles.footerLogo} />
              </Link>
              <p className={styles.footerTagline}>
                TokarCompany - производственно-строительная компания
              </p>
            </div>

            <div className={styles.footerMessengersBlock}>
              <span className={styles.footerSmallLabel}>Связаться напрямую:</span>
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

            <div className={styles.footerPhoneBlock}>
              <a href="tel:+74951755630" className={styles.footerPhone}>
                +7 (495) 175-56-30
              </a>
              <span className={styles.footerHours}>с 09:00 до 18:00 (пн-вс)</span>
            </div>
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
