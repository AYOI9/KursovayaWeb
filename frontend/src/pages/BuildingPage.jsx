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
  const [loading, setLoading] = useState(true);

  const [consultPhone, setConsultPhone] = useState('');
  const [consultName, setConsultName] = useState('');
  const [consultSuccess, setConsultSuccess] = useState('');
  const [consultError, setConsultError] = useState('');

  const [orderOpen, setOrderOpen] = useState(false);
  const [orderName, setOrderName] = useState('');
  const [orderPhone, setOrderPhone] = useState('');
  const [orderEmail, setOrderEmail] = useState('');
  const [orderComment, setOrderComment] = useState('');
  const [orderSuccess, setOrderSuccess] = useState('');
  const [orderError, setOrderError] = useState('');

  useEffect(() => {
    setLoading(true);
    Promise.all([apiRequest(`/buildings/${id}`), apiRequest('/features?section=process')])
      .then(([bData, pData]) => {
        setBuilding(bData);
        setProcessSteps(pData);
        const gallery =
          Array.isArray(bData.gallery) && bData.gallery.length ? bData.gallery : [bData.image_url];
        setActivePhoto(gallery[0]);
        setSelectedOptions([]);
      })
      .catch(() => setBuilding(null))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    if (user) {
      setConsultName((p) => p || user.name || '');
      setConsultPhone((p) => p || user.phone || '');
      setOrderName((p) => p || user.name || '');
      setOrderPhone((p) => p || user.phone || '');
      setOrderEmail((p) => p || user.email || '');
    }
  }, [user]);

  if (loading) {
    return (
      <section className="section">
        <div className="container">Загрузка проекта...</div>
      </section>
    );
  }

  if (!building) {
    return (
      <section className="section">
        <div className="container">
          <h2>Проект не найден</h2>
          <Link to="/catalog" className="btn-primary" style={{ marginTop: 16 }}>
            Вернуться в каталог
          </Link>
        </div>
      </section>
    );
  }

  const gallery =
    Array.isArray(building.gallery) && building.gallery.length
      ? building.gallery
      : [building.image_url];
  const options = Array.isArray(building.options) ? building.options : [];
  const plans = Array.isArray(building.floor_plans) ? building.floor_plans : [];
  const specs = building.specs || {};

  const toggleOption = (opt) => {
    const exists = selectedOptions.some(
      (s) => s.group === opt.group && s.name === opt.name
    );
    if (exists) {
      setSelectedOptions((prev) =>
        prev.filter((s) => !(s.group === opt.group && s.name === opt.name))
      );
    } else {
      setSelectedOptions((prev) => [
        ...prev.filter((s) => s.group !== opt.group),
        opt,
      ]);
    }
  };

  const optionsDelta = selectedOptions.reduce((sum, o) => sum + (Number(o.price_delta) || 0), 0);
  const totalPrice = Math.max(Number(building.price) + optionsDelta, 0);

  const handleInlineConsult = async (e) => {
    e.preventDefault();
    setConsultError('');
    setConsultSuccess('');
    try {
      await apiRequest('/consultations', {
        method: 'POST',
        body: JSON.stringify({
          name: consultName.trim() || 'Посетитель сайта',
          phone: consultPhone,
          subject: `Консультация по проекту ${building.title}`,
          source: 'building_inline',
        }),
      });
      setConsultSuccess('Запрос отправлен! Перезвоним в ближайшее время.');
      setConsultPhone('');
    } catch (err) {
      setConsultError(err.message);
    }
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    setOrderError('');
    setOrderSuccess('');
    try {
      await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          building_id: building.id,
          customer_name: orderName,
          phone: orderPhone,
          email: orderEmail,
          selected_options: selectedOptions,
          comment: orderComment,
        }),
      });
      setOrderSuccess('Расчет заказа сохранен! Менеджер свяжется с вами для уточнения деталей.');
      setOrderComment('');
    } catch (err) {
      setOrderError(err.message);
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
              <Link to={`/catalog?category=${building.category_slug}`}>
                {building.category_title}
              </Link>
              <span>›</span>
              <span>{building.title}</span>
            </div>
            <h1 className="section-title" style={{ marginBottom: 0 }}>
              {building.title}
            </h1>
          </div>

          <button type="button" className="link-arrow" onClick={() => navigate(-1)}>
            <span className="link-arrow-circle">‹</span>
            <span>Вернуться назад</span>
          </button>
        </div>

        <div className={styles.singleTopGrid}>
          <img
            src={activePhoto || building.image_url}
            alt={building.title}
            className={styles.singleMainPhoto}
          />
          <div className={styles.singleThumbs}>
            {gallery.slice(0, 4).map((photo, idx) => (
              <button
                type="button"
                key={`${photo}-${idx}`}
                className={`${styles.singleThumbBtn} ${activePhoto === photo ? styles.active : ''}`}
                onClick={() => setActivePhoto(photo)}
              >
                <img src={photo} alt={`${building.title} ${idx + 1}`} />
              </button>
            ))}
          </div>
        </div>

        <div className={styles.singleSummaryRow}>
          <div className={`card-surface ${styles.priceBox}`}>
            <div className={styles.priceBoxVal}>{formatMoney(totalPrice)}</div>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 22 }}>
              Стоимость строения зависит от выбранной комплектации
            </p>
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%' }}
              onClick={() => {
                setOrderSuccess('');
                setOrderError('');
                setOrderOpen(true);
              }}
            >
              Получить точный расчет
            </button>
          </div>

          <div className={`card-surface ${styles.inlineConsultBox}`}>
            <h2 style={{ fontSize: 26, fontWeight: 400 }}>
              Закажите консультацию, если сомневаетесь
            </h2>
            {consultSuccess && (
              <div className="alert-success" style={{ marginTop: 12 }}>
                {consultSuccess}
              </div>
            )}
            {consultError && (
              <div className="alert-error" style={{ marginTop: 12 }}>
                {consultError}
              </div>
            )}
            <form className={styles.inlineConsultForm} onSubmit={handleInlineConsult}>
              <input
                type="text"
                placeholder="Ваше имя"
                value={consultName}
                onChange={(e) => setConsultName(e.target.value)}
              />
              <input
                type="tel"
                required
                placeholder="+7 (9XX) XXX-XX-XX"
                value={consultPhone}
                onChange={(e) => setConsultPhone(e.target.value)}
              />
              <button type="submit" className="btn-primary">
                Заказать
              </button>
            </form>
          </div>
        </div>

        <div className={`card-surface ${styles.specsBox}`}>
          <h2 className="section-title" style={{ marginBottom: 22 }}>
            Характеристика строения:
          </h2>
          <div style={{ display: 'flex', gap: 28, alignItems: 'center', flexWrap: 'wrap' }}>
            <img
              src={building.image_url}
              alt={building.title}
              className="asymmetric-img"
              style={{ width: 250, height: 170 }}
            />
            <div style={{ flex: 1, minWidth: 260 }}>
              <h3 style={{ fontSize: 26, fontWeight: 500, marginBottom: 10 }}>
                {building.article_code} — {building.title}
              </h3>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 16 }}>
                {building.description}
              </p>
              <div style={{ display: 'flex', gap: 36, flexWrap: 'wrap', fontSize: 15 }}>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Технология: </span>
                  <b>{building.technology}</b>
                </div>
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Сроки строительства: </span>
                  <b>{building.build_days} дней</b>
                </div>
              </div>
            </div>
          </div>

          <div className={styles.specsGrid}>
            <div className={styles.specCell}>
              <img src="/images/icon-area.svg" alt="" style={{ width: 34 }} />
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Площадь</div>
                <div style={{ fontSize: 22, fontWeight: 500 }}>{Number(building.area_sqm)} м²</div>
              </div>
            </div>
            <div className={styles.specCell}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Этажность</div>
                <div style={{ fontSize: 22, fontWeight: 500 }}>{building.floors} эт.</div>
              </div>
            </div>
            <div className={styles.specCell}>
              <img src="/images/icon-dims.svg" alt="" style={{ width: 34 }} />
              <div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Размеры</div>
                <div style={{ fontSize: 22, fontWeight: 500 }}>{building.dimensions}</div>
              </div>
            </div>
          </div>

          {Object.keys(specs).length > 0 && (
            <div
              style={{
                marginTop: 24,
                paddingTop: 20,
                borderTop: '1px solid #f0e6d9',
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                gap: 14,
                fontSize: 14,
              }}
            >
              {specs.wall_material && (
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Стены: </span>
                  <b>{specs.wall_material}</b>
                </div>
              )}
              {specs.foundation && (
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Фундамент: </span>
                  <b>{specs.foundation}</b>
                </div>
              )}
              {specs.roof && (
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Кровля: </span>
                  <b>{specs.roof}</b>
                </div>
              )}
              {specs.windows && (
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Окна: </span>
                  <b>{specs.windows}</b>
                </div>
              )}
              {specs.warranty && (
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Гарантия: </span>
                  <b>{specs.warranty}</b>
                </div>
              )}
            </div>
          )}

          {options.length > 0 && (
            <div style={{ marginTop: 30, paddingTop: 24, borderTop: '1px solid #f0e6d9' }}>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 6 }}>
                Калькулятор комплектации
              </h3>
              <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                Выберите дополнительные опции — итоговая цена пересчитается автоматически:
              </p>
              <div className={styles.optionsGrid}>
                {options.map((opt, idx) => {
                  const isSelected = selectedOptions.some(
                    (s) => s.group === opt.group && s.name === opt.name
                  );
                  return (
                    <button
                      type="button"
                      key={idx}
                      className={`${styles.optionChip} ${isSelected ? styles.selected : ''}`}
                      onClick={() => toggleOption(opt)}
                    >
                      <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--amber)' }}>
                        {opt.group}
                      </div>
                      <div style={{ fontSize: 14, fontWeight: 600, margin: '4px 0' }}>
                        {opt.name}
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                        {opt.price_delta === 0
                          ? 'Включено в базу'
                          : `${opt.price_delta > 0 ? '+' : ''}${formatMoney(opt.price_delta)}`}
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
                  <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 12 }}>
                    {pl.title} {pl.area ? `(${pl.area})` : ''}
                  </h3>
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
            <button
              type="button"
              className="modal-close"
              onClick={() => setOrderOpen(false)}
              aria-label="Закрыть"
            >
              ×
            </button>
            <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>
              Заявка на расчёт: {building.title}
            </h2>
            <p style={{ fontSize: 15, fontWeight: 700, color: 'var(--amber)', marginBottom: 16 }}>
              Итого по комплектации: {formatMoney(totalPrice)}
            </p>
            {orderSuccess && <div className="alert-success">{orderSuccess}</div>}
            {orderError && <div className="alert-error">{orderError}</div>}
            <form onSubmit={handleOrderSubmit}>
              <div className="form-field">
                <label>Ваше имя *</label>
                <input
                  type="text"
                  required
                  value={orderName}
                  onChange={(e) => setOrderName(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label>Телефон *</label>
                <input
                  type="tel"
                  required
                  value={orderPhone}
                  onChange={(e) => setOrderPhone(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label>Email</label>
                <input
                  type="email"
                  value={orderEmail}
                  onChange={(e) => setOrderEmail(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label>Пожелания по участку и срокам</label>
                <textarea
                  rows={3}
                  value={orderComment}
                  onChange={(e) => setOrderComment(e.target.value)}
                />
              </div>
              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                Отправить заявку на расчёт
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
