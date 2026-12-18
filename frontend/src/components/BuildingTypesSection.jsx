import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import styles from './BuildingTypesSection.module.scss';

const typeImages = {
  residential: '/images/type-residential.png',
  commercial: '/images/type-commercial.png',
  garden: '/images/type-garden.png',
};

const typeTitles = {
  residential: 'Жилые строения',
  commercial: 'Коммерческие',
  garden: 'Садовые и хоз',
};

export default function BuildingTypesSection() {
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    apiRequest('/categories')
      .then((data) => setCategories(data))
      .catch(() => {});
  }, []);

  if (!categories.length) return null;

  return (
    <section className="section">
      <div className="container">
        <h2 className="section-title">Мы разделяем 3 вида строений</h2>
        <div className={styles.typesGrid}>
          {categories.map((cat) => (
            <div key={cat.id} className={`asymmetric-card ${styles.typeCard}`}>
              <img
                src={typeImages[cat.slug] || cat.image_url}
                alt={cat.title}
                className="asymmetric-img"
              />
              <div className={styles.typeCardBody}>
                <h3>{typeTitles[cat.slug] || cat.title}</h3>
                <ul className={styles.typeSubList}>
                  {cat.subcategories?.map((sub) => (
                    <li key={sub.id}>
                      <Link to={`/catalog?category=${cat.slug}&subcategory=${sub.slug}`}>
                        {sub.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
