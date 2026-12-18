import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import styles from './ArticlesSection.module.scss';

export default function ArticlesSection() {
  const [articles, setArticles] = useState([]);
  const [startIdx, setStartIdx] = useState(0);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    apiRequest('/articles')
      .then((data) => setArticles(data))
      .catch(() => {});
  }, []);

  if (!articles.length) return null;

  const visibleCount = Math.min(3, articles.length);
  const visible = [];
  for (let i = 0; i < visibleCount; i++) {
    visible.push(articles[(startIdx + i) % articles.length]);
  }

  const prev = () => setStartIdx((i) => (i - 1 + articles.length) % articles.length);
  const next = () => setStartIdx((i) => (i + 1) % articles.length);

  return (
    <section className="section section-white">
      <div className="container">
        <div className={styles.sectionHeaderRow}>
          <h2 className="section-title" style={{ marginBottom: 0 }}>
            Последние статьи
          </h2>
          <div className="slider-controls light">
            <button type="button" className="slider-arrow-btn" onClick={prev} aria-label="Предыдущие статьи">
              ←
            </button>
            <span>
              {startIdx + 1}/{articles.length}
            </span>
            <button type="button" className="slider-arrow-btn" onClick={next} aria-label="Следующие статьи">
              →
            </button>
          </div>
        </div>

        <div className={styles.articlesGrid}>
          {visible.map((art) => (
            <article
              key={art.id}
              className={styles.articleCard}
              onClick={() => setSelected(art)}
            >
              <div className={styles.articleImgWrap}>
                <img src={art.image_url} alt={art.title} className="asymmetric-img" />
                <span className={styles.articleTag}>{art.category_tag}</span>
              </div>
              <h3>{art.title}</h3>
              <p>{art.excerpt}</p>
            </article>
          ))}
        </div>
      </div>

      {selected && (
        <div className="modal-backdrop" onClick={() => setSelected(null)}>
          <div className="modal-card" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="modal-close"
              onClick={() => setSelected(null)}
              aria-label="Закрыть статью"
            >
              ×
            </button>
            <span
              className={styles.articleTag}
              style={{ position: 'static', display: 'inline-block', marginBottom: 14 }}
            >
              {selected.category_tag}
            </span>
            <h2 style={{ fontSize: 26, fontWeight: 700, marginBottom: 16 }}>{selected.title}</h2>
            <img
              src={selected.image_url}
              alt={selected.title}
              className="asymmetric-img"
              style={{ width: '100%', height: 280, marginBottom: 20 }}
            />
            <p style={{ fontSize: 15, lineHeight: 1.8, color: 'var(--text-dark)' }}>
              {selected.content}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
