import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import styles from './CasePage.module.scss';
import shared from '../styles/sharedBlocks.module.scss';

export default function CasePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { openConsult, formatMoney } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    apiRequest(`/cases/${id}`)
      .then((data) => setItem(data))
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <section className="section">
        <div className="container">Загрузка кейса...</div>
      </section>
    );
  }

  if (!item) {
    return (
      <section className="section">
        <div className="container">
          <h2>Кейс не найден</h2>
          <Link to="/works" className="btn-primary" style={{ marginTop: 16 }}>
            Ко всем работам
          </Link>
        </div>
      </section>
    );
  }

  const gallery = Array.isArray(item.gallery) && item.gallery.length ? item.gallery : [item.image_url];
  const specs = item.specs || {};

  return (
    <section className="section" style={{ paddingTop: 28 }}>
      <div className="container">
        <div className="page-top-bar">
          <div>
            <div className="breadcrumbs">
              <Link to="/">Главная страница</Link>
              <span>›</span>
              <Link to="/works">Наши работы</Link>
              <span>›</span>
              <span>{item.title}</span>
            </div>
            <h1 className="section-title" style={{ marginBottom: 0 }}>
              {item.title}
            </h1>
          </div>

          <button type="button" className="link-arrow" onClick={() => navigate(-1)}>
            <span className="link-arrow-circle">‹</span>
            <span>Вернуться назад</span>
          </button>
        </div>

        <div className={shared.twoColGrid} style={{ marginBottom: 42 }}>
          <img
            src={item.image_url}
            alt={item.title}
            className="asymmetric-img"
            style={{ width: '100%', height: 420, boxShadow: 'var(--shadow-card)' }}
          />
          <div className="card-surface" style={{ padding: 34 }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--amber)', marginBottom: 8 }}>
              {item.category_title} · {item.location}
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 14 }}>Характеристики кейса:</h2>
            <p style={{ fontSize: 15, lineHeight: 1.75, marginBottom: 20 }}>{item.description}</p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, fontSize: 15, marginBottom: 24 }}>
              <div>
                Площадь: <b>{Number(item.area_sqm)} м²</b>
              </div>
              <div>
                Срок возведения: <b>{item.build_days} дней</b>
              </div>
              <div>
                Ориентировочный бюджет: <b>{formatMoney(item.price)}</b>
              </div>
              {specs.technology && (
                <div>
                  Технология: <b>{specs.technology}</b>
                </div>
              )}
              {specs.foundation && (
                <div>
                  Фундамент: <b>{specs.foundation}</b>
                </div>
              )}
              {specs.roof && (
                <div>
                  Кровля: <b>{specs.roof}</b>
                </div>
              )}
            </div>

            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => openConsult(`Хочу похожий проект как «${item.title}»`)}
            >
              Заказать консультацию по похожему проекту
            </button>
          </div>
        </div>

        <h2 className="section-title">Фотографии кейса</h2>
        <div className={styles.galleryGrid}>
          {gallery.map((img, i) => (
            <img
              key={i}
              src={img}
              alt={`${item.title} фото ${i + 1}`}
              className={`asymmetric-img ${styles.galleryPhoto}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
