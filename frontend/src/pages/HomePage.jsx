import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import BuildingTypesSection from '../components/BuildingTypesSection';
import ArticlesSection from '../components/ArticlesSection';
import FaqSection from '../components/FaqSection';
import styles from './HomePage.module.scss';
import shared from '../styles/sharedBlocks.module.scss';

const HERO_SLIDES = [
  '/images/hero-house.png',
  '/images/case-1.png',
  '/images/building-2.png',
  '/images/cat-commercial.png',
  '/images/cat-garden.png',
];

const STRUCT_SLIDES = [
  '/images/struct-slider.png',
  '/images/case-2.png',
  '/images/case-3.png',
  '/images/case-5.png',
  '/images/about-house.png',
];

const SEO_SLIDES = [
  '/images/seo-photo.png',
  '/images/case-1.png',
  '/images/case-3.png',
  '/images/building-2.png',
  '/images/about-house.png',
];

export default function HomePage() {
  const [heroIdx, setHeroIdx] = useState(0);
  const [structIdx, setStructIdx] = useState(0);
  const [seoIdx, setSeoIdx] = useState(0);
  const [whyUs, setWhyUs] = useState([]);
  const [structure, setStructure] = useState([]);
  const [categories, setCategories] = useState([]);
  const [company, setCompany] = useState({});
  const [videoOpen, setVideoOpen] = useState(false);

  useEffect(() => {
    Promise.all([
      apiRequest('/features?section=why_us'),
      apiRequest('/features?section=structure'),
      apiRequest('/categories'),
      apiRequest('/company'),
    ])
      .then(([whyRes, structRes, catRes, compRes]) => {
        setWhyUs(whyRes);
        setStructure(structRes);
        setCategories(catRes);
        setCompany(compRes);
      })
      .catch(() => {});
  }, []);

  const stats = company.stats || [];
  const director = (company.quote || []).find((q) => q.info_key === 'director_name');
  const videoInfo = (company.quote || []).find((q) => q.info_key === 'video_label');
  const seo = (company.seo || [])[0];

  const residential = categories.find((c) => c.slug === 'residential');
  const commercial = categories.find((c) => c.slug === 'commercial');
  const garden = categories.find((c) => c.slug === 'garden');

  return (
    <>
      <section className={styles.heroSection}>
        <div className="container">
          <div className={styles.heroGrid}>
            <div>
              <h1 className={styles.heroTitle}>
                Производим и устанавливаем строения разных видов в России
              </h1>
              <p className={styles.heroSubtitle}>
                Индивидуально под ваш запрос построим дом, ресторан, баню, беседку, мангал или
                любую другую постройку
              </p>
              <div className={styles.heroActions}>
                <Link to="/catalog?category=residential" className="btn-primary">
                  Перейти в каталог домов
                </Link>
                <Link to="/catalog?category=garden" className="link-arrow">
                  <span className="link-arrow-circle">›</span>
                  <span>Каталог бань</span>
                </Link>
              </div>
            </div>

            <div className={styles.heroSliderWrap}>
              <img src="/images/hero-deco-top.png" alt="" className={styles.heroDecoTop} />
              <div className={styles.heroSliderFrame}>
                <img src={HERO_SLIDES[heroIdx]} alt="Проект TokarMebel" />
                <div className="slider-controls">
                  <button
                    type="button"
                    className="slider-arrow-btn"
                    onClick={() =>
                      setHeroIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
                    }
                    aria-label="Предыдущий слайд"
                  >
                    ←
                  </button>
                  <span>
                    {heroIdx + 1}/{HERO_SLIDES.length}
                  </span>
                  <button
                    type="button"
                    className="slider-arrow-btn"
                    onClick={() => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length)}
                    aria-label="Следующий слайд"
                  >
                    →
                  </button>
                </div>
              </div>
              <img src="/images/hero-deco-bot.png" alt="" className={styles.heroDecoBot} />
            </div>
          </div>

          <div className={styles.whyUsWrapper}>
            <div className={styles.whyUsBox}>
              <h2 className="section-title" style={{ marginBottom: 32 }}>
                Почему выбирают нас:
              </h2>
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
          </div>
        </div>
      </section>

      <section className={`section ${styles.catalogOverviewSection}`}>
        <div className="container">
          <h2 className="section-title">Каталог проектов</h2>
          <div className={styles.catalogOverviewGrid}>
            {residential && (
              <div className={`asymmetric-card ${styles.catCard}`}>
                <img
                  src={residential.image_url}
                  alt={residential.title}
                  className="asymmetric-img"
                />
                <div className={styles.catCardBody}>
                  <h3>{residential.title}</h3>
                  <p>{residential.description}</p>
                  <Link to={`/catalog?category=${residential.slug}`} className="link-arrow">
                    <span className="link-arrow-circle">›</span>
                    <span>Ознакомиться с проектами</span>
                  </Link>
                </div>
              </div>
            )}

            {commercial && (
              <div className={`asymmetric-card ${styles.catCard}`}>
                <img
                  src={commercial.image_url}
                  alt={commercial.title}
                  className="asymmetric-img"
                />
                <div className={styles.catCardBody}>
                  <h3>{commercial.title}</h3>
                  <p>{commercial.description}</p>
                  <Link to={`/catalog?category=${commercial.slug}`} className="link-arrow">
                    <span className="link-arrow-circle">›</span>
                    <span>Ознакомиться с проектами</span>
                  </Link>
                </div>
              </div>
            )}

            {garden && (
              <div className={`asymmetric-card ${styles.catCardWide}`}>
                <div>
                  <h3>{garden.title}</h3>
                  <p style={{ marginBottom: 22, fontWeight: 300, lineHeight: 1.7 }}>
                    {garden.description}
                  </p>
                  <Link to={`/catalog?category=${garden.slug}`} className="link-arrow">
                    <span className="link-arrow-circle">›</span>
                    <span>Ознакомиться с проектами</span>
                  </Link>
                </div>
                <img src={garden.image_url} alt={garden.title} className="asymmetric-img" />
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <h2 className="section-title">Из чего состоят наши строения?</h2>
          <div className={styles.structureGrid}>
            {structure.map((step) => (
              <div className={styles.structureCard} key={step.id}>
                <span className={styles.structureNum}>{step.step_number}</span>
                <div>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
                {step.image_url && <img src={step.image_url} alt={step.title} />}
              </div>
            ))}
          </div>

          <div className={styles.structureBottomSlider}>
            <img src={STRUCT_SLIDES[structIdx]} alt="Производство и монтаж TokarMebel" />
            <div className="slider-controls">
              <button
                type="button"
                className="slider-arrow-btn"
                onClick={() =>
                  setStructIdx((i) => (i - 1 + STRUCT_SLIDES.length) % STRUCT_SLIDES.length)
                }
                aria-label="Предыдущее фото"
              >
                ←
              </button>
              <span>
                {structIdx + 1}/{STRUCT_SLIDES.length}
              </span>
              <button
                type="button"
                className="slider-arrow-btn"
                onClick={() => setStructIdx((i) => (i + 1) % STRUCT_SLIDES.length)}
                aria-label="Следующее фото"
              >
                →
              </button>
            </div>
          </div>

          <div className={styles.heroActions}>
            <Link to="/catalog?category=residential" className="btn-primary">
              Перейти в каталог домов
            </Link>
            <Link to="/catalog?category=garden" className="link-arrow">
              <span className="link-arrow-circle">›</span>
              <span>Каталог бань</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <h2 className="section-title">О компании TokarMebel</h2>

          <div className={shared.aboutStage}>
            <div className={shared.aboutBanner}>
              <img src="/images/about-house.png" alt="TokarMebel" className={shared.aboutBannerBg} />
            </div>
            <img src="/images/about-director.png" alt="Точилов Александр Николаевич" className={shared.directorCutout} />
            <button
              type="button"
              className={shared.playOverlay}
              onClick={() => setVideoOpen(true)}
              aria-label="Смотреть видео о компании"
            >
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
                <div className={shared.statValue}>
                  {st.info_key === 'years' ? '21 год' : st.label}
                </div>
                <p className={shared.statDesc}>{st.value}</p>
              </div>
            ))}
          </div>

          <div style={{ textAlign: 'center' }}>
            <Link to="/about" className="btn-primary">
              Подробнее о компании
            </Link>
          </div>
        </div>
      </section>

      <BuildingTypesSection />
      <ArticlesSection />
      <FaqSection />

      {seo && (
        <section className="section section-white">
          <div className="container">
            <div className={styles.seoGrid}>
              <div className={styles.seoText}>
                <h2 className="section-title">{seo.label}</h2>
                {seo.value.split('\n\n').map((p, i) => <p key={i}>{p}</p>)}
              </div>
              <div className={styles.seoSliderFrame}>
                <img src={SEO_SLIDES[seoIdx]} alt="Готовый дом TokarMebel" />
                <div className="slider-controls">
                  <button
                    type="button"
                    className="slider-arrow-btn"
                    onClick={() => setSeoIdx((i) => (i - 1 + SEO_SLIDES.length) % SEO_SLIDES.length)}
                  >
                    ←
                  </button>
                  <span>{seoIdx + 1}/{SEO_SLIDES.length}</span>
                  <button
                    type="button"
                    className="slider-arrow-btn"
                    onClick={() => setSeoIdx((i) => (i + 1) % SEO_SLIDES.length)}
                  >
                    →
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {videoOpen && (
        <div className="modal-backdrop" onClick={() => setVideoOpen(false)}>
          <div className="modal-card" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setVideoOpen(false)}
              aria-label="Закрыть"
            >
              ×
            </button>
            <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 14 }}>
              Производство и строительство TokarMebel
            </h3>
            <img
              src="/images/struct-3-prod.png"
              alt="Производство"
              className="asymmetric-img"
              style={{ width: '100%', height: 280, marginBottom: 16 }}
            />
            <p style={{ fontSize: 14, lineHeight: 1.7, color: 'var(--text-muted)' }}>
              Собственные производственные площадки в Карелии и Подмосковье, камерная сушка
              бруса до 7% влажности, индивидуальная 3D-визуализация каждого объекта и монтаж под
              ключ от 14 дней.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
