import { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import styles from './FaqSection.module.scss';

export default function FaqSection() {
  const [items, setItems] = useState([]);
  const [openId, setOpenId] = useState(null);

  useEffect(() => {
    apiRequest('/faq')
      .then((data) => {
        setItems(data);
        if (data.length > 0) setOpenId(data[0].id);
      })
      .catch(() => {});
  }, []);

  if (!items.length) return null;

  return (
    <section className="section">
      <div className="container">
        <h2 className="section-title">Частые вопросы (FAQ)</h2>
        <div className={styles.faqList}>
          {items.map((item, idx) => {
            const isOpen = openId === item.id;
            return (
              <div className={styles.faqItem} key={item.id}>
                <button
                  type="button"
                  className={styles.faqQuestionBtn}
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                >
                  <span>
                    <span className={styles.faqNum}>{String(idx + 1).padStart(2, '0')}</span>
                    {item.question}
                  </span>
                  <span className={styles.faqIcon}>{isOpen ? '×' : '+'}</span>
                </button>
                {isOpen && <div className={styles.faqAnswer}>{item.answer}</div>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
