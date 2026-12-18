import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import ArticlesSection from '../components/ArticlesSection';
import styles from './AboutPage.module.scss';
import shared from '../styles/sharedBlocks.module.scss';

export default function AboutPage() {
  const [whyUs, setWhyUs] = useState([]);
  const [company, setCompany] = useState({});
  const [lightbox, setLightbox] = useState(null);

  useEffect(() => {
    Promise.all([apiRequest('/features?section=why_us'), apiRequest('/company')])
      .then(([w, c]) => {
        setWhyUs(w);
        setCompany(c);
      })
      .catch(() => {});
  }, []);

  const stats = company.stats || [];
  const director = (company.quote || []).find((q) => q.info_key === 'director_name');
  const photos = company.production_photos || [];

  return (
    <>
      <section className="section" style={{ paddingTop: 28 }}>
        <div className="container">
          <div className="breadcrumbs">
            <Link to="/">Главная страница</Link>
            <span>›</span>
            <span>О компании</span>
          </div>

          <h1 className="section-title">О компании TokarMebel</h1>

          <div className={shared.aboutBanner}>
            <img src="/images/about-house.png" alt="О компании" className={shared.aboutBannerBg} />
            <div className={shared.aboutBannerOverlay}>
              <h2 style={{ fontSize: 32, fontWeight: 700, maxWidth: 680 }}>
                Производственно-строительная компания полного цикла с 1998 года
              </h2>
            </div>
          </div>

          {director && (
            <div className={shared.directorQuoteCard}>
              <img
                src="/images/about-director.png"
                alt={director.label}
                className={shared.directorPhoto}
              />
              <div>
                <h3 className={shared.directorName}>{director.label}</h3>
                <p className={shared.directorText}>{director.value}</p>
              </div>
            </div>
          )}

          <div className={shared.statsGrid}>
            {stats.map((st) => (
              <div key={st.id}>
                <div className={shared.statValue}>
                  {st.info_key === 'years' ? '21 год' : st.label}
                </div>
                <p className={shared.statDesc}>{st.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <h2 className="section-title">Почему выбирают нас:</h2>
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
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">Фотографии производства</h2>
          <div className={styles.productionGrid}>
            {photos.map((p) => (
              <div
                key={p.id}
                className={`asymmetric-card ${styles.productionCard}`}
                onClick={() => setLightbox(p)}
              >
                <img
                  src={p.value}
                  alt={p.label}
                  className="asymmetric-img"
                  style={{ width: '100%', height: 210, marginBottom: 12 }}
                />
                <div style={{ fontSize: 14, fontWeight: 600, padding: '0 8px 8px' }}>
                  {p.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ArticlesSection />

      {lightbox && (
        <div className="modal-backdrop" onClick={() => setLightbox(null)}>
          <div className="modal-card" style={{ maxWidth: 740 }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setLightbox(null)}
              aria-label="Закрыть"
            >
              ×
            </button>
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 14 }}>{lightbox.label}</h3>
            <img
              src={lightbox.value}
              alt={lightbox.label}
              className="asymmetric-img"
              style={{ width: '100%', maxHeight: '65vh', objectFit: 'cover' }}
            />
          </div>
        </div>
      )}
    </>
  );
}
