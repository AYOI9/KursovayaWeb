const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'tokar_mebel_super_secret_2026';

app.use(cors({ origin: ['http://localhost:5173', 'http://127.0.0.1:5173'], credentials: true }));
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER || 'user5',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'tokar_mebel',
  password: process.env.DB_PASSWORD || 'user5',
  port: Number(process.env.DB_PORT) || 5433,
});

const getUserId = (req) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    return token ? jwt.verify(token, JWT_SECRET).id : null;
  } catch {
    return null;
  }
};

const authenticateToken = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Токен обязателен' });
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Неверный токен' });
    req.user = user;
    next();
  });
};

const authorizeRoles = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: 'Нет доступа' });
  next();
};

const signToken = (u) => jwt.sign({ id: u.id, name: u.name, email: u.email, role: u.role }, JWT_SECRET, { expiresIn: '24h' });

app.get('/api/health', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT NOW() AS time, current_database() AS db');
    res.json({ ok: true, ...rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/categories', async (_req, res) => {
  try {
    const [cats, subs, counts] = await Promise.all([
      pool.query('SELECT * FROM categories ORDER BY sort_order, id'),
      pool.query('SELECT * FROM subcategories ORDER BY sort_order, id'),
      pool.query('SELECT category_id, COUNT(*)::int AS count FROM buildings GROUP BY category_id'),
    ]);
    const map = Object.fromEntries(counts.rows.map((r) => [r.category_id, r.count]));
    res.json(cats.rows.map((c) => ({ ...c, buildings_count: map[c.id] || 0, subcategories: subs.rows.filter((s) => s.category_id === c.id) })));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/buildings', async (req, res) => {
  try {
    const { category, subcategory, search, minPrice, maxPrice, minArea, maxArea, sort = 'popular', limit = 50, offset = 0 } = req.query;
    const where = [], p = [];
    const add = (cond, val) => { p.push(val); where.push(cond.replace('?', `$${p.length}`)); };
    if (category && category !== 'all') add('c.slug = ?', category);
    if (subcategory && subcategory !== 'all') add('s.slug = ?', subcategory);
    if (search?.trim()) add('(b.title ILIKE ? OR b.article_code ILIKE ? OR b.technology ILIKE ?)', `%${search.trim()}%`);
    if (minPrice) add('b.price >= ?', Number(minPrice));
    if (maxPrice) add('b.price <= ?', Number(maxPrice));
    if (minArea) add('b.area_sqm >= ?', Number(minArea));
    if (maxArea) add('b.area_sqm <= ?', Number(maxArea));

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const sorts = { popular: 'b.is_popular DESC, b.id ASC', alpha: 'b.title ASC', price_asc: 'b.price ASC', price_desc: 'b.price DESC', area_asc: 'b.area_sqm ASC', area_desc: 'b.area_sqm DESC' };
    const fromSql = `FROM buildings b JOIN categories c ON b.category_id = c.id LEFT JOIN subcategories s ON b.subcategory_id = s.id ${whereSql}`;

    const total = (await pool.query(`SELECT COUNT(*)::int AS total ${fromSql}`, p)).rows[0].total;
    p.push(Math.min(Math.max(Number(limit) || 12, 1), 100), Math.max(Number(offset) || 0, 0));
    const items = (await pool.query(
      `SELECT b.*, c.slug AS category_slug, c.title AS category_title, s.slug AS subcategory_slug, s.title AS subcategory_title ${fromSql} ORDER BY ${sorts[sort] || sorts.popular} LIMIT $${p.length - 1} OFFSET $${p.length}`,
      p
    )).rows;
    res.json({ items, total });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/buildings/:id', async (req, res) => {
  try {
    const { rows } = await pool.query(
      'SELECT b.*, c.slug AS category_slug, c.title AS category_title, s.slug AS subcategory_slug, s.title AS subcategory_title FROM buildings b JOIN categories c ON b.category_id = c.id LEFT JOIN subcategories s ON b.subcategory_id = s.id WHERE b.id = $1',
      [Number(req.params.id)]
    );
    if (!rows.length) return res.status(404).json({ error: 'Проект не найден' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/buildings', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { category_id, subcategory_id = null, title, article_code = 'NEW-01', price, area_sqm, dimensions = '8x10 м', floors = 1, build_days = 30, technology = 'Профилированный брус', description = 'Индивидуальный проект TokarMebel под ключ.', image_url = '/images/building-1.png' } = req.body;
    const { rows } = await pool.query(
      'INSERT INTO buildings (category_id, subcategory_id, title, article_code, price, area_sqm, dimensions, floors, build_days, technology, description, image_url, gallery, specs, options, floor_plans) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16) RETURNING *',
      [Number(category_id), subcategory_id ? Number(subcategory_id) : null, title, article_code, Number(price), Number(area_sqm), dimensions, Number(floors), Number(build_days), technology, description, image_url, JSON.stringify([image_url]), JSON.stringify({ wall_material: technology, warranty: '10 лет' }), '[]', JSON.stringify([{ title: '1 этаж', image: '/images/plan-1.png', area: `${area_sqm} м²` }])]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/buildings/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    await pool.query('DELETE FROM buildings WHERE id = $1', [Number(req.params.id)]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/features', async (req, res) => {
  try {
    const { section } = req.query;
    const { rows } = section
      ? await pool.query('SELECT * FROM features WHERE section = $1 ORDER BY sort_order, id', [section])
      : await pool.query('SELECT * FROM features ORDER BY section, sort_order, id');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/articles', async (_req, res) => {
  try {
    res.json((await pool.query('SELECT * FROM articles ORDER BY published_at DESC, id DESC')).rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/articles/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM articles WHERE id = $1', [Number(req.params.id)]);
    if (!rows.length) return res.status(404).json({ error: 'Статья не найдена' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/cases', async (req, res) => {
  try {
    const { category } = req.query;
    const sql = 'SELECT cs.*, c.slug AS category_slug, c.title AS category_title FROM cases cs JOIN categories c ON cs.category_id = c.id';
    const { rows } = category && category !== 'all' ? await pool.query(`${sql} WHERE c.slug = $1 ORDER BY cs.id`, [category]) : await pool.query(`${sql} ORDER BY cs.id`);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/cases/:id', async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT cs.*, c.slug AS category_slug, c.title AS category_title FROM cases cs JOIN categories c ON cs.category_id = c.id WHERE cs.id = $1', [Number(req.params.id)]);
    if (!rows.length) return res.status(404).json({ error: 'Кейс не найден' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/faq', async (_req, res) => {
  try {
    res.json((await pool.query('SELECT * FROM faq ORDER BY sort_order, id')).rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/company', async (_req, res) => {
  try {
    const { rows } = await pool.query('SELECT * FROM company_info ORDER BY section, sort_order, id');
    const grouped = {};
    for (const r of rows) (grouped[r.section] ||= []).push(r);
    res.json(grouped);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone = '', password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Заполните все поля' });
    const hash = await bcrypt.hash(password, 10);
    const { rows } = await pool.query(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, role',
      [name.trim(), email.trim().toLowerCase(), phone.trim(), hash, 'user']
    );
    res.status(201).json({ user: rows[0], token: signToken(rows[0]) });
  } catch (err) {
    res.status(err.code === '23505' ? 409 : 500).json({ error: err.code === '23505' ? 'Email уже занят' : err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const { rows } = await pool.query('SELECT id, name, email, phone, password_hash, role FROM users WHERE email = $1', [email?.trim().toLowerCase()]);
    if (!rows.length || !(await bcrypt.compare(password || '', rows[0].password_hash))) {
      return res.status(401).json({ error: 'Неверные данные' });
    }
    const { password_hash, ...user } = rows[0];
    res.json({ user, token: signToken(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const { rows } = await pool.query('SELECT id, name, email, phone, role FROM users WHERE id = $1', [req.user.id]);
    if (!rows.length) return res.status(404).json({ error: 'Пользователь не найден' });
    const user = rows[0];
    const isAdmin = user.role === 'admin';
    const [consultations, orders] = await Promise.all([
      isAdmin ? pool.query('SELECT * FROM consultations ORDER BY created_at DESC') : pool.query('SELECT * FROM consultations WHERE user_id = $1 ORDER BY created_at DESC', [user.id]),
      isAdmin
        ? pool.query('SELECT o.*, b.title AS building_title FROM project_orders o JOIN buildings b ON o.building_id = b.id ORDER BY o.created_at DESC')
        : pool.query('SELECT o.*, b.title AS building_title FROM project_orders o JOIN buildings b ON o.building_id = b.id WHERE o.user_id = $1 ORDER BY o.created_at DESC', [user.id]),
    ]);
    res.json({ user, consultations: consultations.rows, orders: orders.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/consultations', async (req, res) => {
  try {
    const { name, phone = '', email = '', subject = '', message = '', source = 'website' } = req.body;
    const { rows } = await pool.query(
      'INSERT INTO consultations (user_id, name, phone, email, subject, message, source) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *',
      [getUserId(req), name, phone || null, email || null, subject || null, message || null, source]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/consultations/:id/status', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { rows } = await pool.query('UPDATE consultations SET status = $1 WHERE id = $2 RETURNING *', [req.body.status, Number(req.params.id)]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', async (req, res) => {
  try {
    const { building_id, customer_name, phone, email = '', selected_options = [], comment = '' } = req.body;
    const bRes = await pool.query('SELECT price FROM buildings WHERE id = $1', [Number(building_id)]);
    if (!bRes.rows.length) return res.status(404).json({ error: 'Проект не найден' });
    const opts = Array.isArray(selected_options) ? selected_options : [];
    const total = Number(bRes.rows[0].price) + opts.reduce((s, o) => s + (Number(o.price_delta) || 0), 0);
    const { rows } = await pool.query(
      'INSERT INTO project_orders (user_id, building_id, customer_name, phone, email, selected_options, total_price, comment) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *',
      [getUserId(req), Number(building_id), customer_name, phone, email || null, JSON.stringify(opts), Math.max(total, 0), comment || null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
