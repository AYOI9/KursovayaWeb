import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiRequest } from '../api';
import BuildingTypesSection from '../components/BuildingTypesSection';
import styles from './WorksPage.module.scss';

export default function WorksPage() {
  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    apiRequest('/cases').then(setCases).catch(() => {});
  }, []);

  const visibleCases = showAll ? cases : cases.slice(0, 5);

  return (
    <>
      <section className="section section-white" style={{ paddingTop: 28 }}>
        <div className="container">
          <div className="breadcrumbs">
            <Link to="/">Главная страница</Link>
            <span>›</span>
            <span>Наши работы</span>
          </div>

          <div className="page-top-bar">
            <h1 className="section-title" style={{ marginBottom: 0 }}>Примеры выполненных работ</h1>
            <button type="button" className="link-arrow" onClick={() => navigate(-1)}>
              <span className="link-arrow-circle">‹</span>
              <span>Вернуться назад</span>
            </button>
          </div>

          <div className={styles.casesGrid}>
            {visibleCases.map((item, idx) =>
              idx === 4 ? (
                <div className={styles.caseCardWide} key={item.id}>
                  <div>
                    <h3 className={styles.caseTitle}>{item.title}</h3>
                    <div className={styles.caseArea} style={{ marginBottom: 22 }}>
                      <img src="/images/icon-area.svg" alt="Площадь" />
                      <span>{Number(item.area_sqm)} м²</span>
                    </div>
                    <Link to={`/works/${item.id}`} className={`btn-primary ${styles.caseBtn}`}>Подробнее</Link>
                  </div>
                  <Link to={`/works/${item.id}`}>
                    <img src={item.image_url} alt={item.title} className={`asymmetric-img ${styles.caseWideImg}`} />
                  </Link>
                </div>
              ) : (
                <div className={styles.caseCard} key={item.id}>
                  <div>
                    <Link to={`/works/${item.id}`}>
                      <img src={item.image_url} alt={item.title} className={`asymmetric-img ${styles.caseImg}`} />
                    </Link>
                    <div className={styles.caseBody}>
                      <h3 className={styles.caseTitle}>{item.title}</h3>
                    </div>
                  </div>
                  <div className={`${styles.caseBody} ${styles.caseFooter}`}>
                    <Link to={`/works/${item.id}`} className={`btn-primary ${styles.caseBtn}`}>Подробнее</Link>
                    <span className={styles.caseArea}>
                      <img src="/images/icon-area.svg" alt="Площадь" />
                      {Number(item.area_sqm)} м²
                    </span>
                  </div>
                </div>
              )
            )}
          </div>

          {!showAll && cases.length > 5 && (
            <button type="button" className={styles.loadMoreBtn} onClick={() => setShowAll(true)}>
              Показать еще больше
            </button>
          )}
        </div>
      </section>

      <BuildingTypesSection />
    </>
  );
}
