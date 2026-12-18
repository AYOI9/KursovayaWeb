import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import styles from './CasePage.module.scss';

export default function CasePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { formatMoney } = useAuth();
  const [item, setItem] = useState(null);
  const [activePhoto, setActivePhoto] = useState('');
  const [phone, setPhone] = useState('');
  const [consultMsg, setConsultMsg] = useState('');

  useEffect(() => {
    apiRequest(`/cases/${id}`)
      .then((data) => {
        setItem(data);
        setActivePhoto(data.gallery?.[0] || data.image_url);
      })
      .catch(() => setItem(null));
  }, [id]);

  if (!item) {
    return (
      <section className="section">
        <div className="container">Загрузка кейса...</div>
      </section>
    );
  }

  const gallery = item.gallery?.length ? item.gallery : [item.image_url];
  const specs = item.specs || {};

  const sendConsult = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/consultations', {
        method: 'POST',
        body: JSON.stringify({ name: 'Посетитель кейса', phone, subject: `Консультация по кейсу: ${item.title}`, source: 'case_page' }),
      });
      setConsultMsg('Запрос отправлен!');
      setPhone('');
    } catch (err) {
      setConsultMsg(err.message);
    }
  };

  return (
    <section className="section section-white" style={{ paddingTop: 28 }}>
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
            <h1 className="section-title" style={{ marginBottom: 0 }}>{item.title}</h1>
          </div>

          <button type="button" className="link-arrow" onClick={() => navigate(-1)}>
            <span className="link-arrow-circle">‹</span>
            <span>Вернуться назад</span>
          </button>
        </div>

        <div className={styles.topGalleryGrid}>
          <img src={activePhoto || item.image_url} alt={item.title} className={styles.mainPhoto} />
          <div className={styles.thumbs}>
            {gallery.slice(0, 4).map((photo, i) => (
              <button type="button" key={i} className={`${styles.thumbBtn} ${activePhoto === photo ? styles.active : ''}`} onClick={() => setActivePhoto(photo)}>
                <img src={photo} alt="" />
              </button>
            ))}
          </div>
        </div>

        <div className={styles.middleRow}>
          <div className={`card-surface ${styles.specsCard}`}>
            <h2 style={{ fontSize: 28, fontWeight: 700, marginBottom: 14 }}>Характеристики:</h2>
            <p style={{ fontSize: 15, color: 'var(--text-muted)', lineHeight: 1.7 }}>{item.description}</p>

            <div className={styles.specsRows}>
              <span style={{ color: 'var(--text-muted)' }}>Категория:</span><b>{item.category_title}</b>
              <span style={{ color: 'var(--text-muted)' }}>Расположение:</span><b>{item.location}</b>
              {specs.technology && <><span style={{ color: 'var(--text-muted)' }}>Технология:</span><b>{specs.technology}</b></>}
              {specs.foundation && <><span style={{ color: 'var(--text-muted)' }}>Фундамент:</span><b>{specs.foundation}</b></>}
              {specs.roof && <><span style={{ color: 'var(--text-muted)' }}>Кровля:</span><b>{specs.roof}</b></>}
            </div>

            <div className={styles.metricsStrip}>
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Площадь</div><b>{Number(item.area_sqm)} м²</b></div>
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Срок</div><b>{item.build_days} дней</b></div>
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Бюджет</div><b>{formatMoney(item.price)}</b></div>
            </div>
          </div>

          <div className={`card-surface ${styles.consultBox}`}>
            <h2>Закажите консультацию, если сомневаетесь</h2>
            {consultMsg && <div className="alert-success">{consultMsg}</div>}
            <form onSubmit={sendConsult}>
              <input type="tel" required placeholder="+7 (9XX) XXX-XX-XX" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>Заказать</button>
            </form>
            <p style={{ marginTop: 12, fontSize: 12, color: 'var(--text-muted)' }}>
              Отправляя данные, Вы соглашаетесь на обработку персональных данных
            </p>
          </div>
        </div>

        <h2 className="section-title">Фотографии кейса</h2>
        <div className={styles.galleryGrid}>
          {gallery.map((img, i) => (
            <img key={i} src={img} alt={`${item.title} ${i + 1}`} className={`asymmetric-img ${styles.galleryPhoto}`} />
          ))}
        </div>
      </div>
    </section>
  );
}
