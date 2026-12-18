import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import ArticlesSection from '../components/ArticlesSection';
import styles from './AboutPage.module.scss';
import shared from '../styles/sharedBlocks.module.scss';

const SLIDES = [
  '/images/hero-house.png',
  '/images/case-1.png',
  '/images/building-2.png',
  '/images/cat-commercial.png',
  '/images/cat-garden.png',
];

export default function AboutPage() {
  const navigate = useNavigate();
  const [slideIdx, setSlideIdx] = useState(0);
  const [whyUs, setWhyUs] = useState([]);
  const [company, setCompany] = useState({});
  const [phone, setPhone] = useState('');
  const [consultMsg, setConsultMsg] = useState('');
  const [videoOpen, setVideoOpen] = useState(false);
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    Promise.all([apiRequest('/features?section=why_us'), apiRequest('/company')])
      .then(([w, c]) => { setWhyUs(w); setCompany(c); })
      .catch(() => {});
  }, []);

  const stats = company.stats || [];
  const director = (company.quote || []).find((q) => q.info_key === 'director_name');
  const videoInfo = (company.quote || []).find((q) => q.info_key === 'video_label');
  const photos = company.production_photos || [];

  const sendConsult = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/consultations', {
        method: 'POST',
        body: JSON.stringify({ name: 'Посетитель страницы О компании', phone, subject: 'Консультация со страницы О компании', source: 'about_page' }),
      });
      setConsultMsg('Заявка отправлена! Мы скоро перезвоним.');
      setPhone('');
    } catch (err) {
      setConsultMsg(err.message);
    }
  };

  return (
    <>
      <section className="section section-white" style={{ paddingTop: 28 }}>
        <div className="container">
          <div className="breadcrumbs">
            <Link to="/">Главная страница</Link>
            <span>›</span>
            <span>О компании</span>
          </div>

          <div className="page-top-bar">
            <h1 className="section-title" style={{ marginBottom: 0 }}>О компании</h1>
            <button type="button" className="link-arrow" onClick={() => navigate(-1)}>
              <span className="link-arrow-circle">‹</span>
              <span>Вернуться назад</span>
            </button>
          </div>

          <div className={styles.introGrid}>
            <div className={styles.introText}>
            <p>
              Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor
              incididunt ut labore et dolore magna aliqua. Fermentum iaculis eu non diam phasellus
              vestibulum lorem sed risus. Lorem donec massa sapien faucibus et molestie ac feugiat
              sed. Mauris nunc congue nisi vitae suscipit tellus mauris a. Nisl condimentum id
              venenatis a condimentum vitae sapien pellentesque habitant. Porta non pulvinar neque
              laoreet suspendisse interdum consectetur. Congue quisque egestas diam in arcu cursus
              euismod. Eget gravida cum sociis natoque penatibus et magnis. Sit amet justo donec
              enim diam vulputate ut. Elementum integer enim neque volutpat ac tincidunt vitae.
              Adipiscing at in tellus integer feugiat. Cursus eget nunc scelerisque viverra.
            </p>
            </div>

            <div className={styles.sliderWrap}>
              <img src="/images/hero-deco-top.png" alt="" className={styles.decoTop} />
              <div className={styles.sliderFrame}>
                <img src={SLIDES[slideIdx]} alt="Проект TokarMebel" />
                <div className="slider-controls">
                  <button type="button" className="slider-arrow-btn" onClick={() => setSlideIdx((i) => (i - 1 + SLIDES.length) % SLIDES.length)}>←</button>
                  <span>{slideIdx + 1}/{SLIDES.length}</span>
                  <button type="button" className="slider-arrow-btn" onClick={() => setSlideIdx((i) => (i + 1) % SLIDES.length)}>→</button>
                </div>
              </div>
              <img src="/images/hero-deco-bot.png" alt="" className={styles.decoBot} />
            </div>
          </div>

          <div className={shared.aboutStage}>
            <div className={shared.aboutBanner}>
              <img src="/images/about-house.png" alt="TokarMebel" className={shared.aboutBannerBg} />
            </div>
            <img src="/images/about-director.png" alt="Точилов Александр Николаевич" className={shared.directorCutout} />
            <button type="button" className={shared.playOverlay} onClick={() => setVideoOpen(true)} aria-label="Смотреть видео">
              <img src="/images/icon-play.svg" alt="" />
              <span>{videoInfo ? videoInfo.label : 'Посмотреть короткое видео о компании (2:42 мин)'}</span>
            </button>
            {director && (
              <div className={shared.directorQuoteCard}>
                <img src="/images/icon-quote.svg" alt="" className={shared.quoteIcon} />
                <div>
                  <h3 className={shared.directorName}>{director.label}</h3>
                  <p className={shared.directorText}>{director.value}</p>
                </div>
              </div>
            )}
          </div>

          <div className={shared.statsGrid}>
            {stats.map((st) => (
              <div key={st.id}>
                <div className={shared.statValue}>{st.info_key === 'years' ? '21 год' : st.label}</div>
                <p className={shared.statDesc}>{st.value}</p>
              </div>
            ))}
          </div>

          <div className={styles.ctaRow}>
            <Link to="/catalog?category=residential" className="btn-primary">Перейти в каталог домов</Link>
            <Link to="/catalog?category=garden" className="link-arrow">
              <span className="link-arrow-circle">›</span>
              <span>Каталог бань</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className={styles.whyUsBox}>
            <h2 className="section-title" style={{ marginBottom: 32 }}>Почему выбирают нас:</h2>
            <div className={shared.whyUsGrid}>
              {whyUs.map((item) => (
                <div className={shared.whyUsItem} key={item.id}>
                  {item.icon_url && <img src={item.icon_url} alt={item.title} />}
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.consultBanner}>
            <div>
              <h2 style={{ fontSize: 30, fontWeight: 400, lineHeight: 1.25 }}>
                Закажите консультацию, если сомневаетесь
              </h2>
              {consultMsg && <div className="alert-success" style={{ marginTop: 14 }}>{consultMsg}</div>}
              <form className={styles.consultForm} onSubmit={sendConsult}>
                <input type="tel" required placeholder="+7 (9XX) XXX-XX-XX" value={phone} onChange={(e) => setPhone(e.target.value)} />
                <button type="submit" className="btn-primary">Заказать</button>
              </form>
              <p className={styles.consultConsent}>Отправляя данные, Вы соглашаетесь на обработку персональных данных</p>
            </div>
            <img src="/images/case-1.png" alt="Консультация TokarMebel" className={`asymmetric-img ${styles.consultPhoto}`} />
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <h2 className="section-title">Фотографии производства</h2>
          <div className={styles.productionGrid}>
            {photos.map((p) => (
              <img key={p.id} src={p.value} alt={p.label} className={`asymmetric-img ${styles.productionPhoto}`} onClick={() => setLightbox(p)} />
            ))}
          </div>
        </div>
      </section>

      <ArticlesSection />

      {videoOpen && (
        <div className="modal-backdrop" onClick={() => setVideoOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setVideoOpen(false)}>×</button>
            <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 14 }}>Производство и строительство TokarMebel</h3>
            <img src="/images/struct-3-prod.png" alt="Производство" className="asymmetric-img" style={{ width: '100%', height: 280, marginBottom: 16 }} />
            <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-muted)' }}>
              Собственные производственные площадки в Карелии и Подмосковье, камерная сушка бруса до 7% влажности и монтаж под ключ от 14 дней.
            </p>
          </div>
        </div>
      )}

      {lightbox && (
        <div className="modal-backdrop" onClick={() => setLightbox(null)}>
          <div className="modal-card" style={{ maxWidth: 740 }} onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setLightbox(null)}>×</button>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 14 }}>{lightbox.label}</h3>
            <img src={lightbox.value} alt={lightbox.label} className="asymmetric-img" style={{ width: '100%', maxHeight: '65vh', objectFit: 'cover' }} />
          </div>
        </div>
      )}
    </>
  );
}
