import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import BuildingCard from '../components/BuildingCard';
import styles from './CatalogPage.module.scss';

export default function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { openConsult } = useAuth();

  const [categories, setCategories] = useState([]);
  const [buildings, setBuildings] = useState([]);
  const [total, setTotal] = useState(0);
  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    sort: 'popular',
    minPrice: '',
    maxPrice: '',
    minArea: '',
    maxArea: '',
    limit: 9,
  });

  const category = searchParams.get('category') || 'all';
  const subcategory = searchParams.get('subcategory') || 'all';
  const setF = (patch) => setFilters((p) => ({ ...p, ...patch }));

  useEffect(() => {
    apiRequest('/categories').then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category !== 'all') params.set('category', category);
    if (subcategory !== 'all') params.set('subcategory', subcategory);
    Object.entries(filters).forEach(([k, v]) => { if (v !== '' && v !== null) params.set(k, String(v)); });

    apiRequest(`/buildings?${params}`)
      .then((res) => { setBuildings(res.items); setTotal(res.total); })
      .catch(() => {});
  }, [category, subcategory, filters]);

  const selectCategory = (catSlug, subSlug = 'all') => {
    const next = new URLSearchParams();
    if (catSlug !== 'all') next.set('category', catSlug);
    if (subSlug !== 'all') next.set('subcategory', subSlug);
    setF({ limit: 9 });
    setSearchParams(next);
  };

  const resetFilters = () => {
    setFilters({ search: '', sort: 'popular', minPrice: '', maxPrice: '', minArea: '', maxArea: '', limit: 9 });
    setSearchParams({});
  };

  const activeCategory = categories.find((c) => c.slug === category);

  return (
    <section className="section" style={{ paddingTop: 28 }}>
      <div className="container">
        <div className="breadcrumbs">
          <Link to="/">Главная страница</Link>
          <span>›</span>
          <span>{activeCategory ? activeCategory.title : 'Каталог проектов'}</span>
        </div>

        <div className="page-top-bar">
          <h1 className="section-title" style={{ marginBottom: 0 }}>
            {activeCategory ? activeCategory.title : 'Каталог строений'}
          </h1>
          <div className="search-box">
            <input type="text" placeholder="Поиск по названию, артикулу или технологии..." value={filters.search} onChange={(e) => setF({ search: e.target.value })} />
          </div>
        </div>

        <div className={styles.catalogLayout}>
          <aside className={styles.filtersSidebar}>
            <div className={styles.filterGroup}>
              <div className={styles.filterTitle}>Категория и подкатегория</div>
              <button type="button" className={`${styles.filterCatBtn} ${category === 'all' ? styles.active : ''}`} onClick={() => selectCategory('all')}>
                Все строения
              </button>
              {categories.map((cat) => (
                <div key={cat.id} style={{ marginTop: 6 }}>
                  <button type="button" className={`${styles.filterCatBtn} ${category === cat.slug && subcategory === 'all' ? styles.active : ''}`} onClick={() => selectCategory(cat.slug)}>
                    {cat.title} ({cat.buildings_count})
                  </button>
                  {(category === cat.slug || category === 'all') && (
                    <div style={{ paddingLeft: 12 }}>
                      {cat.subcategories?.map((sub) => (
                        <button key={sub.id} type="button" className={`${styles.filterCatBtn} ${subcategory === sub.slug ? styles.active : ''}`} style={{ fontSize: 12 }} onClick={() => selectCategory(cat.slug, sub.slug)}>
                          › {sub.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className={styles.filterGroup}>
              <div className={styles.filterTitle}>Сортировать по:</div>
              <select className={styles.filterSelect} value={filters.sort} onChange={(e) => setF({ sort: e.target.value })}>
                <option value="popular">Популярности</option>
                <option value="alpha">Алфавиту</option>
                <option value="price_asc">Цене (сначала дешевле)</option>
                <option value="price_desc">Цене (сначала дороже)</option>
                <option value="area_asc">Площади (сначала меньше)</option>
                <option value="area_desc">Площади (сначала больше)</option>
              </select>
            </div>

            <div className={styles.filterGroup}>
              <div className={styles.filterTitle}>Площадь (м²):</div>
              <div className={styles.filterRangeInputs}>
                <input type="number" placeholder="от 10" value={filters.minArea} onChange={(e) => setF({ minArea: e.target.value })} />
                <input type="number" placeholder="до 500" value={filters.maxArea} onChange={(e) => setF({ maxArea: e.target.value })} />
              </div>
            </div>

            <div className={styles.filterGroup}>
              <div className={styles.filterTitle}>Цена (₽):</div>
              <div className={styles.filterRangeInputs}>
                <input type="number" placeholder="от 500 000" value={filters.minPrice} onChange={(e) => setF({ minPrice: e.target.value })} />
                <input type="number" placeholder="до 10 000 000" value={filters.maxPrice} onChange={(e) => setF({ maxPrice: e.target.value })} />
              </div>
            </div>

            <button type="button" className="btn-outline" style={{ width: '100%' }} onClick={resetFilters}>
              Сбросить фильтры
            </button>
          </aside>

          <div>
            {buildings.length === 0 ? (
              <div className="card-surface" style={{ padding: 40, textAlign: 'center' }}>
                <p style={{ marginBottom: 16 }}>По заданным фильтрам проекты не найдены.</p>
                <button type="button" className="btn-primary" onClick={resetFilters}>Показать все проекты</button>
              </div>
            ) : (
              <div className={styles.buildingsGrid}>
                {buildings.map((item) => <BuildingCard key={item.id} building={item} />)}
              </div>
            )}

            {buildings.length < total && (
              <button type="button" className={styles.loadMoreBar} onClick={() => setF({ limit: filters.limit + 6 })}>
                Показать еще больше ({total - buildings.length})
              </button>
            )}

            <div className={styles.customProjectBanner}>
              <div>
                <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Нет подходящего проекта?</h2>
                <p style={{ fontSize: 14, color: 'var(--text-muted)', maxWidth: 460 }}>
                  Разработаем проект индивидуально под ваш запрос с помощью 3D-макета и точного расчета сметы.
                </p>
              </div>
              <button type="button" className="btn-primary" onClick={() => openConsult('Разработка индивидуального проекта')}>
                Разработать проект
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
