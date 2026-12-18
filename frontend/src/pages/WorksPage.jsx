import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import BuildingTypesSection from '../components/BuildingTypesSection';
import styles from './WorksPage.module.scss';
import cardStyles from '../components/BuildingCard.module.scss';

export default function WorksPage() {
  const [cases, setCases] = useState([]);
  const [activeCat, setActiveCat] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const query = activeCat === 'all' ? '' : `?category=${activeCat}`;
    apiRequest(`/cases${query}`)
      .then((data) => setCases(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [activeCat]);

  return (
    <>
      <section className="section" style={{ paddingTop: 28 }}>
        <div className="container">
          <div className="breadcrumbs">
            <Link to="/">Главная страница</Link>
            <span>›</span>
            <span>Наши работы</span>
          </div>

          <h1 className="section-title">Наши работы и реализованные кейсы</h1>

          <div className="tabs-row">
            {[
              { slug: 'all', label: 'Все объекты' },
              { slug: 'residential', label: 'Жилое' },
              { slug: 'commercial', label: 'Коммерческое' },
              { slug: 'garden', label: 'Садовое' },
            ].map((tab) => (
              <button
                type="button"
                key={tab.slug}
                className={`tab-btn ${activeCat === tab.slug ? 'active' : ''}`}
                onClick={() => setActiveCat(tab.slug)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="card-surface" style={{ padding: 40, textAlign: 'center' }}>
              Загрузка выполненных работ...
            </div>
          ) : (
            <div className={styles.casesGrid}>
              {cases.map((item) => (
                <div className={`asymmetric-card ${cardStyles.buildingCard}`} key={item.id}>
                  <Link to={`/works/${item.id}`}>
                    <img
                      src={item.image_url}
                      alt={item.title}
                      className={cardStyles.buildingCardImg}
                      style={{ height: 230 }}
                    />
                  </Link>
                  <div className={cardStyles.buildingCardBody}>
                    <div
                      style={{
                        fontSize: 12,
                        color: 'var(--amber)',
                        fontWeight: 700,
                        marginBottom: 6,
                      }}
                    >
                      {item.category_title} · {item.location}
                    </div>
                    <h3 className={cardStyles.buildingCardTitle}>{item.title}</h3>
                    <div className={cardStyles.buildingCardMeta}>
                      <span>
                        <img src="/images/icon-area.svg" alt="" />
                        {Number(item.area_sqm)} м²
                      </span>
                      <span>Срок: {item.build_days} дн.</span>
                    </div>
                    <Link
                      to={`/works/${item.id}`}
                      className="btn-primary"
                      style={{ width: '100%', padding: '12px 16px', fontSize: 13 }}
                    >
                      Подробнее
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <BuildingTypesSection />
    </>
  );
}
