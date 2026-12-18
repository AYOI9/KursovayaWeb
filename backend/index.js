const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');
require('dotenv').config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'tokar_mebel_super_secret_2026';

app.use(
  cors({
    origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
    credentials: true,
  })
);
app.use(express.json());

const pool = new Pool({
  user: process.env.DB_USER || 'user5',
  host: process.env.DB_HOST || 'localhost',
  database: process.env.DB_NAME || 'tokar_mebel',
  password: process.env.DB_PASSWORD || 'user5',
  port: Number(process.env.DB_PORT) || 5433,
});

const authenticateToken = (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Недействительный или истекший токен' });
    }
    req.user = user;
    next();
  });
};

const optionalAuth = (req, _res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return next();

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (!err) req.user = user;
    next();
  });
};

const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Не авторизован' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Недостаточно прав' });
    }
    next();
  };
};

app.get('/api/health', async (_req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS time, current_database() AS db');
    res.json({ ok: true, ...result.rows[0] });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

app.get('/api/categories', async (_req, res) => {
  try {
    const [catsRes, subsRes, countsRes] = await Promise.all([
      pool.query('SELECT * FROM categories ORDER BY sort_order, id'),
      pool.query('SELECT * FROM subcategories ORDER BY sort_order, id'),
      pool.query('SELECT category_id, COUNT(*)::int AS count FROM buildings GROUP BY category_id'),
    ]);

    const countMap = new Map(countsRes.rows.map((r) => [r.category_id, r.count]));
    const items = catsRes.rows.map((cat) => ({
      ...cat,
      buildings_count: countMap.get(cat.id) || 0,
      subcategories: subsRes.rows.filter((s) => s.category_id === cat.id),
    }));

    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/buildings', async (req, res) => {
  try {
    const {
      category,
      subcategory,
      search,
      minPrice,
      maxPrice,
      minArea,
      maxArea,
      sort = 'popular',
      limit = 50,
      offset = 0,
    } = req.query;

    const conditions = [];
    const params = [];

    if (category && category !== 'all') {
      params.push(category);
      conditions.push(`c.slug = $${params.length}`);
    }
    if (subcategory && subcategory !== 'all') {
      params.push(subcategory);
      conditions.push(`s.slug = $${params.length}`);
    }
    if (search && search.trim()) {
      params.push(`%${search.trim()}%`);
      conditions.push(
        `(b.title ILIKE $${params.length} OR b.article_code ILIKE $${params.length} OR b.technology ILIKE $${params.length})`
      );
    }
    if (minPrice !== undefined && minPrice !== '') {
      params.push(Number(minPrice));
      conditions.push(`b.price >= $${params.length}`);
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      params.push(Number(maxPrice));
      conditions.push(`b.price <= $${params.length}`);
    }
    if (minArea !== undefined && minArea !== '') {
      params.push(Number(minArea));
      conditions.push(`b.area_sqm >= $${params.length}`);
    }
    if (maxArea !== undefined && maxArea !== '') {
      params.push(Number(maxArea));
      conditions.push(`b.area_sqm <= $${params.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

    const sortMap = {
      popular: 'b.is_popular DESC, b.id ASC',
      alpha: 'b.title ASC',
      price_asc: 'b.price ASC',
      price_desc: 'b.price DESC',
      area_asc: 'b.area_sqm ASC',
      area_desc: 'b.area_sqm DESC',
    };
    const orderBy = sortMap[sort] || sortMap.popular;

    const countSql = `
      SELECT COUNT(*)::int AS total
      FROM buildings b
      JOIN categories c ON b.category_id = c.id
      LEFT JOIN subcategories s ON b.subcategory_id = s.id
      ${whereClause}
    `;
    const countRes = await pool.query(countSql, params);

    const limitVal = Math.min(Math.max(Number(limit) || 12, 1), 100);
    const offsetVal = Math.max(Number(offset) || 0, 0);

    const listParams = [...params, limitVal, offsetVal];
    const listSql = `
      SELECT b.*, c.slug AS category_slug, c.title AS category_title,
             s.slug AS subcategory_slug, s.title AS subcategory_title
      FROM buildings b
      JOIN categories c ON b.category_id = c.id
      LEFT JOIN subcategories s ON b.subcategory_id = s.id
      ${whereClause}
      ORDER BY ${orderBy}
      LIMIT $${listParams.length - 1} OFFSET $${listParams.length}
    `;
    const listRes = await pool.query(listSql, listParams);

    res.json({
      items: listRes.rows,
      total: countRes.rows[0].total,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/buildings/:id', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: 'Некорректный ID проекта' });
    }
    const result = await pool.query(
      `SELECT b.*, c.slug AS category_slug, c.title AS category_title,
              s.slug AS subcategory_slug, s.title AS subcategory_title
       FROM buildings b
       JOIN categories c ON b.category_id = c.id
       LEFT JOIN subcategories s ON b.subcategory_id = s.id
       WHERE b.id = $1`,
      [id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Проект не найден' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/buildings', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const {
      category_id,
      subcategory_id = null,
      title,
      article_code = 'NEW-01',
      price,
      area_sqm,
      dimensions = '8x10 м',
      floors = 1,
      build_days = 30,
      technology = 'Профилированный брус',
      description = 'Индивидуальный проект TokarMebel под ключ.',
      image_url = '/images/building-1.png',
    } = req.body;

    if (!category_id || !title || !price || !area_sqm) {
      return res.status(400).json({ error: 'Заполните категорию, название, цену и площадь' });
    }

    const result = await pool.query(
      `INSERT INTO buildings (
        category_id, subcategory_id, title, article_code, price, area_sqm,
        dimensions, floors, build_days, technology, description, image_url,
        gallery, specs, options, floor_plans, is_popular
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, FALSE)
      RETURNING *`,
      [
        Number(category_id),
        subcategory_id ? Number(subcategory_id) : null,
        title.trim(),
        article_code.trim(),
        Number(price),
        Number(area_sqm),
        dimensions,
        Number(floors),
        Number(build_days),
        technology,
        description,
        image_url,
        JSON.stringify([image_url]),
        JSON.stringify({ wall_material: technology, warranty: '10 лет' }),
        JSON.stringify([{ group: 'Фундамент', name: 'Ленточный монолитный (база)', price_delta: 0 }]),
        JSON.stringify([{ title: '1 этаж', image: '/images/plan-1.png', area: `${area_sqm} м²` }]),
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/buildings/:id', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const id = Number(req.params.id);
    const result = await pool.query('DELETE FROM buildings WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Проект не найден' });
    }
    res.json({ success: true, id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/features', async (req, res) => {
  try {
    const { section } = req.query;
    const result = section
      ? await pool.query('SELECT * FROM features WHERE section = $1 ORDER BY sort_order, id', [section])
      : await pool.query('SELECT * FROM features ORDER BY section, sort_order, id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/articles', async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM articles ORDER BY published_at DESC, id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/articles/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM articles WHERE id = $1', [Number(req.params.id)]);
    if (result.rows.length === 0) return res.status(404).json({ error: 'Статья не найдена' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/cases', async (req, res) => {
  try {
    const { category } = req.query;
    const sql =
      category && category !== 'all'
        ? `SELECT cs.*, c.slug AS category_slug, c.title AS category_title
           FROM cases cs JOIN categories c ON cs.category_id = c.id
           WHERE c.slug = $1 ORDER BY cs.id`
        : `SELECT cs.*, c.slug AS category_slug, c.title AS category_title
           FROM cases cs JOIN categories c ON cs.category_id = c.id
           ORDER BY cs.id`;
    const result = category && category !== 'all' ? await pool.query(sql, [category]) : await pool.query(sql);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/cases/:id', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT cs.*, c.slug AS category_slug, c.title AS category_title
       FROM cases cs JOIN categories c ON cs.category_id = c.id
       WHERE cs.id = $1`,
      [Number(req.params.id)]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Кейс не найден' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/faq', async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM faq ORDER BY sort_order, id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/company', async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM company_info ORDER BY section, sort_order, id');
    const grouped = {};
    for (const row of result.rows) {
      if (!grouped[row.section]) grouped[row.section] = [];
      grouped[row.section].push(row);
    }
    res.json(grouped);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, phone = '', password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Заполните имя, email и пароль' });
    }
    if (password.length < 4) {
      return res.status(400).json({ error: 'Пароль должен быть не короче 4 символов' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [cleanEmail]);
    if (existing.rows.length > 0) {
      return res.status(409).json({ error: 'Пользователь с таким email уже зарегистрирован' });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (name, email, phone, password_hash, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, role, created_at',
      [name.trim(), cleanEmail, phone.trim(), passwordHash, 'user']
    );

    const user = result.rows[0];
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.status(201).json({ user, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Введите email и пароль' });
    }

    const result = await pool.query(
      'SELECT id, name, email, phone, password_hash, role, created_at FROM users WHERE email = $1',
      [email.trim().toLowerCase()]
    );
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    const userRow = result.rows[0];
    const valid = await bcrypt.compare(password, userRow.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Неверный email или пароль' });
    }

    const user = {
      id: userRow.id,
      name: userRow.name,
      email: userRow.email,
      phone: userRow.phone,
      role: userRow.role,
      created_at: userRow.created_at,
    };

    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({ user, token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const userRes = await pool.query(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = $1',
      [req.user.id]
    );
    if (userRes.rows.length === 0) {
      return res.status(404).json({ error: 'Пользователь не найден' });
    }
    const user = userRes.rows[0];

    const isAdmin = user.role === 'admin';
    const [consultationsRes, ordersRes] = await Promise.all([
      isAdmin
        ? pool.query('SELECT * FROM consultations ORDER BY created_at DESC')
        : pool.query('SELECT * FROM consultations WHERE user_id = $1 ORDER BY created_at DESC', [user.id]),
      isAdmin
        ? pool.query(
            `SELECT o.*, b.title AS building_title, b.article_code
             FROM project_orders o JOIN buildings b ON o.building_id = b.id
             ORDER BY o.created_at DESC`
          )
        : pool.query(
            `SELECT o.*, b.title AS building_title, b.article_code
             FROM project_orders o JOIN buildings b ON o.building_id = b.id
             WHERE o.user_id = $1 ORDER BY o.created_at DESC`,
            [user.id]
          ),
    ]);

    res.json({
      user,
      consultations: consultationsRes.rows,
      orders: ordersRes.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/consultations', optionalAuth, async (req, res) => {
  try {
    const { name, phone = '', email = '', subject = '', message = '', source = 'website' } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ error: 'Укажите ваше имя' });
    }
    if (!phone.trim() && !email.trim()) {
      return res.status(400).json({ error: 'Укажите телефон или email для связи' });
    }

    const result = await pool.query(
      `INSERT INTO consultations (user_id, name, phone, email, subject, message, source)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        req.user ? req.user.id : null,
        name.trim(),
        phone.trim() || null,
        email.trim() || null,
        subject.trim() || null,
        message.trim() || null,
        source,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.patch('/api/consultations/:id/status', authenticateToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!['new', 'in_progress', 'done'].includes(status)) {
      return res.status(400).json({ error: 'Недопустимый статус' });
    }
    const result = await pool.query(
      'UPDATE consultations SET status = $1 WHERE id = $2 RETURNING *',
      [status, Number(req.params.id)]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Заявка не найдена' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/orders', optionalAuth, async (req, res) => {
  try {
    const { building_id, customer_name, phone, email = '', selected_options = [], comment = '' } = req.body;
    if (!building_id || !customer_name?.trim() || !phone?.trim()) {
      return res.status(400).json({ error: 'Укажите проект, имя и телефон' });
    }

    const bRes = await pool.query('SELECT id, price FROM buildings WHERE id = $1', [Number(building_id)]);
    if (bRes.rows.length === 0) {
      return res.status(404).json({ error: 'Выбранный проект не найден' });
    }

    const basePrice = Number(bRes.rows[0].price);
    const opts = Array.isArray(selected_options) ? selected_options : [];
    const delta = opts.reduce((acc, opt) => acc + (Number(opt.price_delta) || 0), 0);
    const totalPrice = Math.max(basePrice + delta, 0);

    const result = await pool.query(
      `INSERT INTO project_orders (user_id, building_id, customer_name, phone, email, selected_options, total_price, comment)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        req.user ? req.user.id : null,
        Number(building_id),
        customer_name.trim(),
        phone.trim(),
        email.trim() || null,
        JSON.stringify(opts),
        totalPrice,
        comment.trim() || null,
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
