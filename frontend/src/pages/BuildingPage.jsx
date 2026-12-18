import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import styles from './BuildingPage.module.scss';

export default function BuildingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, formatMoney } = useAuth();

  const [building, setBuilding] = useState(null);
  const [processSteps, setProcessSteps] = useState([]);
  const [activePhoto, setActivePhoto] = useState('');
  const [selectedOptions, setSelectedOptions] = useState([]);
  const [consult, setConsult] = useState({ name: '', phone: '', msg: '' });
  const [orderOpen, setOrderOpen] = useState(false);
  const [order, setOrder] = useState({ name: '', phone: '', email: '', comment: '', msg: '' });

  useEffect(() => {
    Promise.all([apiRequest(`/buildings/${id}`), apiRequest('/features?section=process')])
      .then(([b, p]) => {
        setBuilding(b);
        setProcessSteps(p);
        setActivePhoto(b.gallery?.[0] || b.image_url);
        setSelectedOptions([]);
      })
      .catch(() => setBuilding(null));
  }, [id]);

  useEffect(() => {
    if (!user) return;
    setConsult((p) => ({ ...p, name: p.name || user.name || '', phone: p.phone || user.phone || '' }));
    setOrder((p) => ({ ...p, name: p.name || user.name || '', phone: p.phone || user.phone || '', email: p.email || user.email || '' }));
  }, [user]);

  if (!building) {
    return (
      <section className="section">
        <div className="container">Загрузка проекта...</div>
      </section>
    );
  }

  const gallery = building.gallery?.length ? building.gallery : [building.image_url];
  const options = Array.isArray(building.options) ? building.options : [];
  const plans = Array.isArray(building.floor_plans) ? building.floor_plans : [];
  const specs = building.specs || {};
  const specLabels = [
    ['wall_material', 'Стены'],
    ['foundation', 'Фундамент'],
    ['roof', 'Кровля'],
    ['windows', 'Окна'],
    ['warranty', 'Гарантия'],
  ];

  const toggleOption = (opt) => {
    const exists = selectedOptions.some((s) => s.group === opt.group && s.name === opt.name);
    setSelectedOptions((prev) =>
      exists
        ? prev.filter((s) => !(s.group === opt.group && s.name === opt.name))
        : [...prev.filter((s) => s.group !== opt.group), opt]
    );
  };

  const totalPrice = Math.max(
    Number(building.price) + selectedOptions.reduce((sum, o) => sum + (Number(o.price_delta) || 0), 0),
    0
  );

  const sendConsult = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/consultations', {
        method: 'POST',
        body: JSON.stringify({ name: consult.name || 'Посетитель сайта', phone: consult.phone, subject: `Консультация: ${building.title}`, source: 'building_inline' }),
      });
      setConsult((p) => ({ ...p, phone: '', msg: 'Запрос отправлен!' }));
    } catch (err) {
      setConsult((p) => ({ ...p, msg: err.message }));
    }
  };

  const sendOrder = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({ building_id: building.id, customer_name: order.name, phone: order.phone, email: order.email, selected_options: selectedOptions, comment: order.comment }),
      });
      setOrder((p) => ({ ...p, comment: '', msg: 'Расчет заказа сохранен! Менеджер свяжется с вами.' }));
    } catch (err) {
      setOrder((p) => ({ ...p, msg: err.message }));
    }
  };

  return (
    <section className="section" style={{ paddingTop: 28 }}>
      <div className="container">
        <div className="page-top-bar" style={{ marginBottom: 20 }}>
          <div>
            <div className="breadcrumbs">
              <Link to="/">Главная страница</Link>
              <span>›</span>
              <Link to={`/catalog?category=${building.category_slug}`}>{building.category_title}</Link>
              <span>›</span>
              <span>{building.title}</span>
            </div>
            <h1 className="section-title" style={{ marginBottom: 0 }}>{building.title}</h1>
          </div>
          <button type="button" className="link-arrow" onClick={() => navigate(-1)}>
            <span className="link-arrow-circle">‹</span>
            <span>Вернуться назад</span>
          </button>
        </div>

        <div className={styles.singleTopGrid}>
          <img src={activePhoto || building.image_url} alt={building.title} className={styles.singleMainPhoto} />
          <div className={styles.singleThumbs}>
            {gallery.slice(0, 4).map((photo, idx) => (
              <button type="button" key={idx} className={`${styles.singleThumbBtn} ${activePhoto === photo ? styles.active : ''}`} onClick={() => setActivePhoto(photo)}>
                <img src={photo} alt="" />
              </button>
            ))}
          </div>
        </div>

        <div className={styles.singleSummaryRow}>
          <div className={`card-surface ${styles.priceBox}`}>
            <div className={styles.priceBoxVal}>{formatMoney(totalPrice)}</div>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 22 }}>Стоимость строения зависит от выбранной комплектации</p>
            <button type="button" className="btn-primary" style={{ width: '100%' }} onClick={() => { setOrder((p) => ({ ...p, msg: '' })); setOrderOpen(true); }}>
              Получить точный расчет
            </button>
          </div>

          <div className={`card-surface ${styles.inlineConsultBox}`}>
            <h2 style={{ fontSize: 26, fontWeight: 400 }}>Закажите консультацию, если сомневаетесь</h2>
            {consult.msg && <div className="alert-success" style={{ marginTop: 12 }}>{consult.msg}</div>}
            <form className={styles.inlineConsultForm} onSubmit={sendConsult}>
              <input type="text" placeholder="Ваше имя" value={consult.name} onChange={(e) => setConsult({ ...consult, name: e.target.value })} />
              <input type="tel" required placeholder="+7 (9XX) XXX-XX-XX" value={consult.phone} onChange={(e) => setConsult({ ...consult, phone: e.target.value })} />
              <button type="submit" className="btn-primary">Заказать</button>
            </form>
          </div>
        </div>

        <div className={`card-surface ${styles.specsBox}`}>
          <h2 className="section-title" style={{ marginBottom: 22 }}>Характеристика строения:</h2>
          <div style={{ display: 'flex', gap: 28, alignItems: 'center', flexWrap: 'wrap' }}>
            <img src={building.image_url} alt={building.title} className="asymmetric-img" style={{ width: 250, height: 170 }} />
            <div style={{ flex: 1, minWidth: 260 }}>
              <h3 style={{ fontSize: 26, fontWeight: 500, marginBottom: 10 }}>{building.article_code} — {building.title}</h3>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 16 }}>{building.description}</p>
              <div style={{ display: 'flex', gap: 36, flexWrap: 'wrap', fontSize: 15 }}>
                <span>Технология: <b>{building.technology}</b></span>
                <span>Сроки: <b>{building.build_days} дней</b></span>
              </div>
            </div>
          </div>

          <div className={styles.specsGrid}>
            <div className={styles.specCell}>
              <img src="/images/icon-area.svg" alt="" style={{ width: 34 }} />
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Площадь</div><b>{Number(building.area_sqm)} м²</b></div>
            </div>
            <div className={styles.specCell}>
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Этажность</div><b>{building.floors} эт.</b></div>
            </div>
            <div className={styles.specCell}>
              <img src="/images/icon-dims.svg" alt="" style={{ width: 34 }} />
              <div><div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Размеры</div><b>{building.dimensions}</b></div>
            </div>
          </div>

          <div style={{ marginTop: 24, paddingTop: 20, borderTop: '1px solid #f0e6d9', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14, fontSize: 14 }}>
            {specLabels.map(([key, label]) => specs[key] && (
              <div key={key}><span style={{ color: 'var(--text-muted)' }}>{label}: </span><b>{specs[key]}</b></div>
            ))}
          </div>

          {options.length > 0 && (
            <div style={{ marginTop: 30, paddingTop: 24, borderTop: '1px solid #f0e6d9' }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>Калькулятор комплектации</h3>
              <div className={styles.optionsGrid}>
                {options.map((opt, idx) => {
                  const active = selectedOptions.some((s) => s.group === opt.group && s.name === opt.name);
                  return (
                    <button type="button" key={idx} className={`${styles.optionChip} ${active ? styles.selected : ''}`} onClick={() => toggleOption(opt)}>
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--amber)' }}>{opt.group}</div>
                      <div style={{ fontSize: 14, fontWeight: 600, margin: '4px 0' }}>{opt.name}</div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {opt.price_delta === 0 ? 'Включено в базу' : `${opt.price_delta > 0 ? '+' : ''}${formatMoney(opt.price_delta)}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {plans.length > 0 && (
          <div>
            <h2 className="section-title">Планировки</h2>
            <div className={styles.plansGrid}>
              {plans.map((pl, idx) => (
                <div className={styles.planCard} key={idx}>
                  <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>{pl.title} {pl.area ? `(${pl.area})` : ''}</h3>
                  <img src={pl.image} alt={pl.title} />
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <h2 className="section-title">Процесс работы</h2>
          <div className={styles.processGrid}>
            {processSteps.map((step) => (
              <div className={`card-surface ${styles.processCard}`} key={step.id}>
                <span className={styles.processBadge}>{step.step_number}</span>
                <h3 style={{ fontSize: 20, fontWeight: 600, marginBottom: 10 }}>{step.title}</h3>
                <p style={{ fontSize: 14, fontWeight: 300, lineHeight: 1.7 }}>{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {orderOpen && (
        <div className="modal-backdrop" onClick={() => setOrderOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="modal-close" onClick={() => setOrderOpen(false)}>×</button>
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Заявка: {building.title}</h2>
            <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--amber)', marginBottom: 16 }}>Итого: {formatMoney(totalPrice)}</p>
            {order.msg && <div className="alert-success">{order.msg}</div>}
            <form onSubmit={sendOrder}>
              <div className="form-field"><label>Ваше имя *</label><input type="text" required value={order.name} onChange={(e) => setOrder({ ...order, name: e.target.value })} /></div>
              <div className="form-field"><label>Телефон *</label><input type="tel" required value={order.phone} onChange={(e) => setOrder({ ...order, phone: e.target.value })} /></div>
              <div className="form-field"><label>Email</label><input type="email" value={order.email} onChange={(e) => setOrder({ ...order, email: e.target.value })} /></div>
              <div className="form-field"><label>Комментарий</label><textarea rows={3} value={order.comment} onChange={(e) => setOrder({ ...order, comment: e.target.value })} /></div>
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>Отправить заявку</button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
