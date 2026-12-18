-- psql: psql -U user5 -d postgres -f database.sql
-- DBeaver/pgAdmin: сначала выполнить CREATE DATABASE tokar_mebel;, затем подключиться к tokar_mebel и выполнить всё ниже \c tokar_mebel

CREATE DATABASE tokar_mebel;
\c tokar_mebel

DROP TABLE IF EXISTS project_orders CASCADE;
DROP TABLE IF EXISTS consultations CASCADE;
DROP TABLE IF EXISTS company_info CASCADE;
DROP TABLE IF EXISTS faq CASCADE;
DROP TABLE IF EXISTS cases CASCADE;
DROP TABLE IF EXISTS articles CASCADE;
DROP TABLE IF EXISTS features CASCADE;
DROP TABLE IF EXISTS buildings CASCADE;
DROP TABLE IF EXISTS subcategories CASCADE;
DROP TABLE IF EXISTS categories CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    phone VARCHAR(40),
    password_hash TEXT NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'user',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE categories (
    id SERIAL PRIMARY KEY,
    slug VARCHAR(60) NOT NULL UNIQUE,
    title VARCHAR(120) NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE subcategories (
    id SERIAL PRIMARY KEY,
    category_id INT NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    slug VARCHAR(80) NOT NULL UNIQUE,
    title VARCHAR(160) NOT NULL,
    sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE buildings (
    id SERIAL PRIMARY KEY,
    category_id INT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    subcategory_id INT REFERENCES subcategories(id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    article_code VARCHAR(40) NOT NULL,
    price INT NOT NULL,
    area_sqm NUMERIC(6,1) NOT NULL,
    dimensions VARCHAR(40) NOT NULL,
    floors INT NOT NULL DEFAULT 1,
    build_days INT NOT NULL DEFAULT 30,
    technology VARCHAR(180) NOT NULL,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
    specs JSONB NOT NULL DEFAULT '{}'::jsonb,
    options JSONB NOT NULL DEFAULT '[]'::jsonb,
    floor_plans JSONB NOT NULL DEFAULT '[]'::jsonb,
    is_popular BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE features (
    id SERIAL PRIMARY KEY,
    section VARCHAR(40) NOT NULL,
    step_number VARCHAR(10),
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    icon_url TEXT,
    image_url TEXT,
    sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE articles (
    id SERIAL PRIMARY KEY,
    title VARCHAR(220) NOT NULL,
    category_tag VARCHAR(80) NOT NULL DEFAULT 'Архитектура',
    excerpt TEXT NOT NULL,
    content TEXT NOT NULL,
    image_url TEXT NOT NULL,
    published_at DATE NOT NULL DEFAULT CURRENT_DATE
);

CREATE TABLE cases (
    id SERIAL PRIMARY KEY,
    category_id INT NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
    title VARCHAR(200) NOT NULL,
    location VARCHAR(160) NOT NULL,
    area_sqm NUMERIC(6,1) NOT NULL,
    build_days INT NOT NULL DEFAULT 45,
    price INT NOT NULL DEFAULT 1450000,
    description TEXT NOT NULL,
    image_url TEXT NOT NULL,
    gallery JSONB NOT NULL DEFAULT '[]'::jsonb,
    specs JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE faq (
    id SERIAL PRIMARY KEY,
    question VARCHAR(300) NOT NULL,
    answer TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE company_info (
    id SERIAL PRIMARY KEY,
    section VARCHAR(60) NOT NULL,
    info_key VARCHAR(80) NOT NULL,
    label VARCHAR(160) NOT NULL,
    value TEXT NOT NULL,
    sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE consultations (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(120) NOT NULL,
    phone VARCHAR(40),
    email VARCHAR(160),
    subject VARCHAR(160),
    message TEXT,
    source VARCHAR(60) NOT NULL DEFAULT 'website',
    status VARCHAR(30) NOT NULL DEFAULT 'new',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE project_orders (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE SET NULL,
    building_id INT NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    customer_name VARCHAR(120) NOT NULL,
    phone VARCHAR(40) NOT NULL,
    email VARCHAR(160),
    selected_options JSONB NOT NULL DEFAULT '[]'::jsonb,
    total_price INT NOT NULL,
    comment TEXT,
    status VARCHAR(30) NOT NULL DEFAULT 'new',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO users (name, email, phone, password_hash, role) VALUES
('Точилов Александр', 'admin@tokarmebel.com', '+7 (495) 175-56-30', '$2a$10$nxWxvKsyrmJHkp0X6IqXM.O7GkhpiaUY5EjUMaCkqDxQJsELT86pi', 'admin'),
('Демо Клиент', 'user@tokarmebel.com', '+7 (926) 188-55-66', '$2a$10$PqmNkbxmw8y4kx2vJvxxzeAKMAXBk3O/9ZPMaoK/CsWaMxr51gY7y', 'user');

INSERT INTO categories (slug, title, description, image_url, sort_order) VALUES
('residential', 'Жилое', 'Раздел с домами, дачами, коттеджами, виллами, усадьбами и особняками', '/images/cat-residential.png', 1),
('commercial', 'Коммерческое', 'Раздел с базами отдыха, гостиницами, ресторанами, кафе и магазинами', '/images/cat-commercial.png', 2),
('garden', 'Садовое', 'Раздел с банями, беседками, альтанками, гаражами, кухнями, площадками, мангальными зонами и барбекю', '/images/cat-garden.png', 3);

INSERT INTO subcategories (category_id, slug, title, sort_order) VALUES
(1, 'doma-profilirovannyi-brus', 'Дома из профилированного бруса', 1),
(1, 'doma-ocilindrovannyi-brus', 'Дома из оцилиндрованного бруса', 2),
(1, 'karkasnye-doma', 'Каркасные дома', 3),
(1, 'doma-iz-bloka', 'Дома из блока', 4),
(1, 'kottedzhi', 'Коттеджи и виллы', 5),
(2, 'bazy-otdyha', 'Базы отдыха', 1),
(2, 'gostinicy', 'Гостиницы', 2),
(2, 'restorany', 'Рестораны', 3),
(2, 'kafe', 'Кафе', 4),
(2, 'magaziny', 'Магазины', 5),
(3, 'derevyannye-bani', 'Деревянные бани', 1),
(3, 'besedki', 'Беседки и альтанки', 2),
(3, 'garazhi', 'Гаражи', 3),
(3, 'kuhni', 'Садовые кухни', 4),
(3, 'mangal-zony', 'Мангальные зоны и барбекю', 5);

INSERT INTO buildings (
    category_id, subcategory_id, title, article_code, price, area_sqm, dimensions, floors, build_days, technology,
    description, image_url, gallery, specs, options, floor_plans, is_popular
) VALUES
(
    1, 1, 'Вариант Z-65 «Bavaria»', 'Z-65', 2400000, 135.0, '7,5x9 м', 2, 35, 'Дом из профилированного бруса',
    'Двухэтажный просторный дом с панорамным остеклением, уютной террасой и продуманной планировкой для семьи из 4–5 человек.',
    '/images/building-1.png',
    '["/images/building-1.png", "/images/single-main.png", "/images/single-thumb-2.png", "/images/single-thumb-3.png", "/images/single-thumb-4.png"]',
    '{"wall_material":"Профилированный брус 200х200 мм","foundation":"Монолитный ленточный","roof":"Металлочерепица Grand Line","windows":"Двухкамерные энергосберегающие","insulation":"Базальтовая вата 200 мм","warranty":"10 лет"}',
    '[{"group":"Фундамент","name":"Ленточный монолитный (база)","price_delta":0},{"group":"Фундамент","name":"Свайно-винтовой","price_delta":-110000},{"group":"Фундамент","name":"Монолитная плита УШП","price_delta":340000},{"group":"Кровля","name":"Металлочерепица (база)","price_delta":0},{"group":"Кровля","name":"Фальцевая кровля","price_delta":205000},{"group":"Отделка","name":"Чистовая отделка под ключ","price_delta":500000}]',
    '[{"title":"1 этаж","image":"/images/plan-1.png","area":"72 м²"},{"title":"2 этаж","image":"/images/plan-2.png","area":"63 м²"}]',
    TRUE
),
(
    1, 1, 'Вариант ST-56 «Barcelona»', 'ST-56', 6720000, 249.0, '12x14 м', 2, 45, 'Дом из клееного бруса и газоблока',
    'Флагманский проект «Barcelona» сочетает натуральное дерево, камень и увеличенную зону гостиной со вторым светом.',
    '/images/building-2.png',
    '["/images/single-main.png", "/images/single-thumb-2.png", "/images/single-thumb-3.png", "/images/single-thumb-4.png", "/images/building-2.png"]',
    '{"wall_material":"Газоблок + декоративный брус","foundation":"Монолитная плита","roof":"Битумная черепица Shinglas","windows":"Алюминиевый профиль Rehau","insulation":"200 мм минеральная вата","warranty":"10 лет"}',
    '[{"group":"Фундамент","name":"Монолитная плита (база)","price_delta":0},{"group":"Фундамент","name":"Усиленная плита с тёплым полом","price_delta":430000},{"group":"Фасад","name":"Лиственница + штукатурка (база)","price_delta":0},{"group":"Фасад","name":"Термодерево премиум","price_delta":395000},{"group":"Электросеть","name":"Полная разводка + умный дом","price_delta":290000}]',
    '[{"title":"1 этаж","image":"/images/plan-1.png","area":"138 м²"},{"title":"2 этаж","image":"/images/plan-2.png","area":"111 м²"}]',
    TRUE
),
(
    1, 2, 'Вариант ST-25 «Garden ECO»', 'ST-25', 1390000, 71.0, '7x10 м', 1, 21, 'Дом из оцилиндрованного бруса',
    'Компактный экологичный дом или гостевой коттедж с широкой террасой, идеальный для загородного отдыха.',
    '/images/building-3.png',
    '["/images/building-3.png", "/images/single-thumb-2.png", "/images/single-thumb-3.png"]',
    '{"wall_material":"Оцилиндрованный брус 200 мм","foundation":"Свайно-ростверковый","roof":"Металлочерепица","windows":"Деревянные евроокна","insulation":"Межвенцовый джут","warranty":"7 лет"}',
    '[{"group":"Фундамент","name":"Свайно-ростверковый (база)","price_delta":0},{"group":"Фундамент","name":"Монолитный ленточный","price_delta":155000},{"group":"Отделка","name":"Шлифовка и покраска Tikkurila","price_delta":180000}]',
    '[{"title":"План 1 этажа","image":"/images/plan-1.png","area":"71 м²"}]',
    TRUE
),
(
    1, 3, 'Вариант ST-53 «Feeria»', 'ST-53', 2350000, 53.6, '6x9 м', 1, 18, 'Каркасный дом',
    'Современный одноэтажный каркасный дом в скандинавском стиле с энергоэффективным утеплением.',
    '/images/building-4.png',
    '["/images/building-4.png", "/images/single-thumb-4.png", "/images/single-thumb-2.png"]',
    '{"wall_material":"Сухой строганный каркас 150х50 мм","foundation":"Винтовые сваи","roof":"Фальцевая кровля","windows":"Пластиковые 5-камерные","insulation":"200 мм базальтовая вата","warranty":"10 лет"}',
    '[{"group":"Фундамент","name":"Свайный (база)","price_delta":0},{"group":"Фундамент","name":"Монолитная плита","price_delta":215000},{"group":"Терраса","name":"Открытая терраса 18 м²","price_delta":145000}]',
    '[{"title":"Планировка","image":"/images/plan-1.png","area":"53.6 м²"}]',
    FALSE
),
(
    1, 5, 'Вариант LX-75 «JULIA»', 'LX-75', 5640000, 187.0, '10x12 м', 2, 40, 'Дом из клееного бруса',
    'Респектабельный двухэтажный коттедж с тремя спальнями, кабинетом и просторной кухней-столовой.',
    '/images/building-5.png',
    '["/images/building-5.png", "/images/single-main.png", "/images/single-thumb-3.png"]',
    '{"wall_material":"Клееный брус 200х240 мм","foundation":"Ленточный монолитный","roof":"Керамическая черепица","windows":"Энергосберегающие ламинированные","insulation":"250 мм кровля","warranty":"15 лет"}',
    '[{"group":"Кровля","name":"Керамическая черепица (база)","price_delta":0},{"group":"Отопление","name":"Тёплый водяной пол 1 этажа","price_delta":265000}]',
    '[{"title":"1 этаж","image":"/images/plan-1.png","area":"102 м²"},{"title":"2 этаж","image":"/images/plan-2.png","area":"85 м²"}]',
    TRUE
),
(
    1, 2, 'Вариант ST-49v2 «Nevada»', 'ST-49v2', 5810000, 146.0, '9x11 м', 2, 38, 'Дом из оцилиндрованного бруса',
    'Двухэтажный сруб с балконом и просторной верандой для круглогодичного проживания.',
    '/images/building-6.png',
    '["/images/building-6.png", "/images/single-thumb-2.png", "/images/single-thumb-4.png"]',
    '{"wall_material":"Оцилиндрованный брус 220 мм","foundation":"Монолитный ленточный","roof":"Мягкая кровля","windows":"Rehau Thermo","insulation":"Эковата 200 мм","warranty":"10 лет"}',
    '[{"group":"Покраска","name":"Масло-воск Osmo","price_delta":228000},{"group":"Терраса","name":"Остекление веранды","price_delta":324000}]',
    '[{"title":"1 этаж","image":"/images/plan-1.png","area":"81 м²"},{"title":"2 этаж","image":"/images/plan-2.png","area":"65 м²"}]',
    FALSE
),
(
    1, 5, 'Вариант OS-77 «Milano»', 'OS-77', 7820000, 192.0, '11x13 м', 2, 48, 'Комбинированный дом шале',
    'Дом в стиле альпийского шале: каменный первый этаж и тёплый деревянный мансардный уровень.',
    '/images/building-7.png',
    '["/images/building-7.png", "/images/single-main.png", "/images/single-thumb-2.png"]',
    '{"wall_material":"Керамоблок + клееный брус","foundation":"УШП плита","roof":"Натуральная черепица","windows":"Панорамный алюминий","insulation":"200 мм","warranty":"15 лет"}',
    '[{"group":"Камин","name":"Дровяной камин с дымоходом","price_delta":360000},{"group":"Умный дом","name":"Базовый пакет автоматизации","price_delta":228000}]',
    '[{"title":"1 этаж","image":"/images/plan-1.png","area":"108 м²"},{"title":"2 этаж","image":"/images/plan-2.png","area":"84 м²"}]',
    TRUE
),
(
    1, 1, 'Вариант ST-22 «Classic»', 'ST-22', 2880000, 131.0, '8x10 м', 2, 32, 'Дом из профилированного бруса',
    'Классическая архитектура, двускатная крыша и оптимальное соотношение стоимости и полезной площади.',
    '/images/building-8.png',
    '["/images/building-8.png", "/images/single-thumb-3.png", "/images/single-thumb-4.png"]',
    '{"wall_material":"Профилированный брус 180 мм","foundation":"Ленточный","roof":"Металлочерепица","windows":"Двухкамерный стеклопакет","insulation":"150 мм","warranty":"10 лет"}',
    '[{"group":"Отделка","name":"Комплектация под ключ","price_delta":432000}]',
    '[{"title":"1 этаж","image":"/images/plan-1.png","area":"70 м²"},{"title":"2 этаж","image":"/images/plan-2.png","area":"61 м²"}]',
    FALSE
),
(
    1, 3, 'Вариант ST-65 «Elegant»', 'ST-65', 5520000, 112.0, '8,5x11 м', 1, 28, 'Каркасный дом премиум',
    'Элегантный одноэтажный дом с панорамными окнами в пол и высокой крышей-лофт в гостиной.',
    '/images/building-9.png',
    '["/images/building-9.png", "/images/single-thumb-2.png"]',
    '{"wall_material":"Каркас LVL + имитация бруса","foundation":"Монолитная плита","roof":"Фальцевая кровля","windows":"Панорамное закалённое стекло","insulation":"250 мм","warranty":"10 лет"}',
    '[{"group":"Фасад","name":"Планкен лиственница","price_delta":264000}]',
    '[{"title":"Планировка","image":"/images/plan-1.png","area":"112 м²"}]',
    FALSE
),
(
    1, 4, 'Вариант ST-16 «Classic Plus»', 'ST-16', 2210000, 110.0, '8x9 м', 2, 34, 'Дом из блока и дерева',
    'Практичный загородный дом из газобетона с деревянной отделкой фасада и крыльцом.',
    '/images/building-10.png',
    '["/images/building-10.png", "/images/single-thumb-3.png"]',
    '{"wall_material":"Газобетон D400 + дерево","foundation":"Ленточный","roof":"Металлочерепица","windows":"Rehau Blitz","insulation":"100 мм фасад","warranty":"10 лет"}',
    '[{"group":"Фасад","name":"Декоративная штукатурка + брус","price_delta":180000}]',
    '[{"title":"1 этаж","image":"/images/plan-1.png","area":"58 м²"},{"title":"2 этаж","image":"/images/plan-2.png","area":"52 м²"}]',
    FALSE
),
(
    1, 1, 'Вариант ST-23 «ECO Soul»', 'ST-23', 5160000, 186.0, '10x11 м', 2, 36, 'Дом из профилированного бруса',
    'Тёплый и светлый деревянный дом с большими окнами, двумя санузлами и крытой террасой.',
    '/images/building-11.png',
    '["/images/building-11.png", "/images/single-main.png"]',
    '{"wall_material":"Профилированный брус камерной сушки","foundation":"Ленточный монолитный","roof":"Битумная черепица","windows":"Двухкамерные","insulation":"200 мм","warranty":"10 лет"}',
    '[{"group":"Отделка","name":"Инженерные сети под ключ","price_delta":468000}]',
    '[{"title":"1 этаж","image":"/images/plan-1.png","area":"98 м²"},{"title":"2 этаж","image":"/images/plan-2.png","area":"88 м²"}]',
    TRUE
),
(
    1, 5, 'Вариант ST-99 «Edinburgh»', 'ST-99', 5900000, 250.0, '12x15 м', 2, 50, 'Особняк из клееного бруса',
    'Просторный особняк для большой семьи с гаражом на 2 автомобиля и зоной спа.',
    '/images/building-12.png',
    '["/images/building-12.png", "/images/single-main.png", "/images/single-thumb-2.png"]',
    '{"wall_material":"Клееный брус 240 мм","foundation":"Монолитная плита","roof":"Натуральная черепица","windows":"Деревянные премиум","insulation":"250 мм","warranty":"15 лет"}',
    '[{"group":"Спа-зона","name":"Встроенная сауна и купель","price_delta":624000}]',
    '[{"title":"1 этаж","image":"/images/plan-1.png","area":"140 м²"},{"title":"2 этаж","image":"/images/plan-2.png","area":"110 м²"}]',
    TRUE
),
(
    2, 8, 'Ресторан «Карельский Сруб»', 'CM-14', 8160000, 310.0, '15x20 м', 2, 55, 'Коммерческое здание из бруса',
    'Готовый проект загородного ресторана на 90 посадочных мест с летней террасой и банкетным залом.',
    '/images/cat-commercial.png',
    '["/images/cat-commercial.png", "/images/case-5.png", "/images/case-6.png"]',
    '{"wall_material":"Оцилиндрованный брус 240 мм","foundation":"Монолитная плита","roof":"Битумная черепица","windows":"Панорамные витринные","insulation":"200 мм","warranty":"10 лет"}',
    '[{"group":"Кухня","name":"Вытяжная и вентиляционная система","price_delta":528000},{"group":"Терраса","name":"Летняя крытая площадка 80 м²","price_delta":456000}]',
    '[{"title":"Зал и кухня","image":"/images/plan-1.png","area":"190 м²"},{"title":"Банкетный зал","image":"/images/plan-2.png","area":"120 м²"}]',
    TRUE
),
(
    2, 6, 'Гостиничный комплекс «Timber Lodge»', 'CM-08', 7080000, 220.0, '11x20 м', 2, 48, 'Модульно-брусовой отель',
    'Коттедж-отель на 6 комфортных номеров с отдельными входами для баз отдыха и эко-курортов.',
    '/images/case-6.png',
    '["/images/case-6.png", "/images/cat-commercial.png"]',
    '{"wall_material":"Профилированный брус 200 мм","foundation":"Ленточный","roof":"Металлочерепица","windows":"Энергосберегающие","insulation":"200 мм","warranty":"10 лет"}',
    '[{"group":"Комплектация","name":"Разводка сантехники по 6 номерам","price_delta":576000}]',
    '[{"title":"Типовой этаж","image":"/images/plan-1.png","area":"110 м²"}]',
    FALSE
),
(
    3, 11, 'Баня «Традиция» с террасой', 'GD-11', 1180000, 42.0, '6x7 м', 1, 14, 'Деревянная баня из оцилиндрованного бруса',
    'Уютная баня из карельской сосны с парной из липы, комнатой отдыха и открытой террасой под навесом.',
    '/images/cat-garden.png',
    '["/images/cat-garden.png", "/images/building-13.png"]',
    '{"wall_material":"Оцилиндрованный брус 180 мм","foundation":"Свайно-ленточный","roof":"Металлочерепица","windows":"Деревянные влагостойкие","insulation":"Фольгированный утеплитель","warranty":"7 лет"}',
    '[{"group":"Печь","name":"Дровяная печь с панорамной дверцей","price_delta":115000},{"group":"Купель","name":"Деревянная купель на террасу","price_delta":149000}]',
    '[{"title":"План бани","image":"/images/plan-1.png","area":"42 м²"}]',
    TRUE
),
(
    3, 12, 'Беседка «Панорама» с барбекю', 'GD-04', 580000, 24.0, '4x6 м', 1, 10, 'Садовая постройка из сухого бруса',
    'Просторная садовая беседка для компании до 14 человек с зоной под мангал и мягким освещением.',
    '/images/building-13.png',
    '["/images/building-13.png", "/images/cat-garden.png"]',
    '{"wall_material":"Клееный брус 140х140 мм","foundation":"Столбчатый","roof":"Гибкая черепица","windows":"Опционально мягкие окна","insulation":"Нет","warranty":"5 лет"}',
    '[{"group":"Барбекю","name":"Кирпичный мангальный комплекс","price_delta":180000},{"group":"Остекление","name":"Раздвижное безрамное остекление","price_delta":228000}]',
    '[{"title":"Схема беседки","image":"/images/plan-1.png","area":"24 м²"}]',
    FALSE
);

INSERT INTO features (section, step_number, title, description, icon_url, image_url, sort_order) VALUES
('why_us', NULL, 'Эксклюзивный дизайн', 'Не имеющий аналогов в России', '/images/why-design.svg', NULL, 1),
('why_us', NULL, 'Разработка модели', 'Индивидуальной с помощью 3D-визуализации в нашем приложении', '/images/why-3d.svg', NULL, 2),
('why_us', NULL, 'Сертификаты качества', 'Подтверждают наши материалы и комплектующие', '/images/why-cert.svg', NULL, 3),
('why_us', NULL, 'Работа под ключ', 'В среднем за Х дней от установки фундамента до сдачи объекта в эксплуатацию', '/images/why-turnkey.svg', NULL, 4),

('structure', '01', 'Создание 3D-макета', 'Это визуализация строения через экран гаджета. Макет создается индивидуально для клиента. Главная задача 3D-визуализации: учесть все детали в разработке и показать конечный вид проекта в оригинальном цвете и размере.', NULL, '/images/struct-1-3d.png', 1),
('structure', '02', 'Взятие замеров и создание фундамента', 'Мы выезжаем на объект, обсуждаем задачу, выявляем потребность клиента и берем замеры. Строим несущую конструкцию с применением лазерного уровня, чтобы фундамент получился максимально крепким и ровным.', NULL, '/images/struct-2-measure.png', 2),
('structure', '03', 'Производство конструкции', 'На одном из 4 заводов по всей территории России мы производим конструкцию по техническому заданию. Задание создается и согласуется с вами через прописанный договор в начале работ.', NULL, '/images/struct-3-prod.png', 3),
('structure', '04', 'Монтажные работы', 'Выполним полный объем работ: от возведения фундамента до устройства кровли и сантехники. В конечном итоге можно сразу использовать строение, а не докупать материал на собственные деньги.', NULL, '/images/struct-4-mount.png', 4),

('process', 'Процесс 1', 'Общение с экспертами', 'Ваше знакомство с представителем компании. Проведение консультации по интересующим вопросам и согласование всех деталей и размеров объекта.', NULL, NULL, 1),
('process', 'Процесс 2', 'Подбор варианта', 'Создание индивидуального 3D-макета вашего проекта. Заключение договора по выбранному варианту и оплата предоплаты проекта.', NULL, NULL, 2),
('process', 'Процесс 3', 'Процесс работы и сдача проекта', 'Подготовка фундамента и материалов конструкции. Доставка на место и монтажные работы. Сдача проекта на месте и оплата оставшейся суммы.', NULL, NULL, 3);

INSERT INTO articles (title, category_tag, excerpt, content, image_url, published_at) VALUES
(
    'Готовый загородный дом или самостоятельное строительство?',
    'Архитектура',
    'Купить или построить дом с нуля – неизбежный вопрос, когда возникает желание приобрести частную недвижимость за городом.',
    'Выбор между готовым домом и строительством по индивидуальному проекту зависит от ваших сроков, бюджета и требований к планировке. Строительство под ключ позволяет контролировать качество фундамента, влажность бруса (до 7% по ГОСТ) и инженерных коммуникаций на каждом этапе, а также экономит до 20% бюджета за счёт отсутствия переплат посредникам.',
    '/images/article-1.png',
    '2026-10-12'
),
(
    'Авторские проекты домов – почему эксклюзив выгоднее',
    'Архитектура',
    'Владельцу предстоит решить вопрос: купить готовый типовой вариант или заказать индивидуальный.',
    'Индивидуальное проектирование учитывает стороны света, рельеф участка, розу ветров и состав вашей семьи. Благодаря 3D-визуализации ещё до заливки фундамента вы увидите каждый узел будущего строения, сможете скорректировать расположение окон и террас и избежать дорогих переделок на стройплощадке.',
    '/images/article-2.png',
    '2026-11-03'
),
(
    'Красивые дома: 100+ фото лучших проектов',
    'Архитектура',
    'Современная малоэтажная застройка представлена как типовыми архитектурными решениями, так и авторскими проектами.',
    'В подборке представлены ключевые тренды загородной архитектуры: панорамное остекление, комбинированные фасады из камня и лиственницы, стиль шале, скандинавский минимализм и просторные крытые террасы для круглогодичного отдыха.',
    '/images/article-3.png',
    '2026-11-24'
),
(
    'Как выбрать толщину бруса для круглогодичного дома',
    'Технологии',
    'Разбираемся, чем отличается профилированный брус 180 мм от клееного бруса 240 мм и как это влияет на отопление зимой.',
    'Для сезонной дачи достаточно сечения 140–160 мм, тогда как для постоянного проживания в зимний период оптимален брус от 200 мм камерной сушки. Он не даёт трещин, держит тепло и не требует дополнительного наружного утепления.',
    '/images/building-1.png',
    '2026-12-01'
),
(
    'Фундамент на участке со сложным грунтом: плита или сваи?',
    'Строительство',
    'От правильного выбора основания зависит долговечность деревянного и каркасного дома.',
    'Перед началом работ наши инженеры берут пробы грунта и проверяют перепад высот лазерным нивелиром. На пучинистых грунтах отлично работает свайно-ростверковый фундамент, а для тяжёлых комбинированных проектов мы рекомендуем утеплённую монолитную плиту.',
    '/images/building-5.png',
    '2026-12-09'
);

INSERT INTO cases (category_id, title, location, area_sqm, build_days, price, description, image_url, gallery, specs) VALUES
(1, 'Дом в Одинцово (2024)', 'Московская обл., г. Одинцово', 135.0, 38, 3000000, 'Двухэтажный загородный дом из профилированного бруса с террасой, панорамными окнами и отделкой под ключ.', '/images/case-1.png', '["/images/case-1.png", "/images/single-main.png", "/images/single-thumb-2.png"]', '{"technology":"Профилированный брус 200 мм","foundation":"Ленточный монолитный","roof":"Металлочерепица"}'),
(1, 'Дом в Истре', 'Московская обл., г. Истра', 164.0, 42, 4030000, 'Семейный коттедж с тремя спальнями, просторной гостиной и крытой парковкой.', '/images/case-2.png', '["/images/case-2.png", "/images/single-thumb-3.png"]', '{"technology":"Клееный брус","foundation":"Монолитная плита","roof":"Битумная черепица"}'),
(1, 'Дом в Красногорске', 'Московская обл., г. Красногорск', 180.0, 44, 4680000, 'Современный дом в стиле шале с каменным цоколем и деревянным вторым этажом.', '/images/case-3.png', '["/images/case-3.png", "/images/single-thumb-4.png"]', '{"technology":"Комбинированный (газоблок + брус)","foundation":"УШП","roof":"Керамическая черепица"}'),
(1, 'Дом на Новой Риге (2023)', 'Московская обл., КП «Лесной»', 210.0, 47, 5570000, 'Двухэтажная резиденция с баней и летней кухней на одном участке.', '/images/case-4.png', '["/images/case-4.png", "/images/single-main.png"]', '{"technology":"Оцилиндрованный брус 220 мм","foundation":"Ленточный","roof":"Металлочерепица"}'),
(2, 'Дом в Дмитрове (2022)', 'Московская обл., г. Дмитров', 249.0, 52, 6600000, 'Большой гостевой дом с банкетной зоной и камином.', '/images/case-5.png', '["/images/case-5.png", "/images/single-thumb-2.png"]', '{"technology":"Клееный брус 240 мм","foundation":"Монолитная плита","roof":"Битумная черепица"}'),
(2, 'Мини-отель в Красной Поляне', 'Краснодарский край, Красная Поляна', 195.0, 45, 5040000, 'Мини-отель из экологичного бруса с 5 отдельными апартаментами.', '/images/case-6.png', '["/images/case-6.png", "/images/single-thumb-3.png"]', '{"technology":"Профилированный брус","foundation":"Ленточный","roof":"Фальцевая кровля"}'),
(3, 'Дом в Звенигороде', 'Московская обл., г. Звенигород', 187.0, 40, 4540000, 'Загородный дом с комплексом из бани и закрытой мангальной беседки.', '/images/case-7.png', '["/images/case-7.png", "/images/single-thumb-4.png"]', '{"technology":"Каркасно-брусовая технология","foundation":"Свайно-ростверковый","roof":"Гибкая черепица"}'),
(3, 'Дом в Сестрорецке (2024)', 'Ленинградская обл., г. Сестрорецк', 142.0, 32, 3220000, 'Уютный дом с баней и деревянной террасой у воды.', '/images/case-8.png', '["/images/case-8.png", "/images/single-main.png"]', '{"technology":"Оцилиндрованный брус 200 мм","foundation":"Свайный","roof":"Металлочерепица"}');

INSERT INTO faq (question, answer, sort_order) VALUES
('Сколько времени занимает строительство дома под ключ?', 'В среднем от 21 до 50 дней в зависимости от площади и выбранной технологии. Каркасные и садовые строения монтируются за 10–25 дней, двухэтажные дома из бруса — за 30–48 дней.', 1),
('Какая влажность древесины используется на производстве?', 'Мы применяем камерную сушку до 7% влажности в соответствии с нормативами ГОСТ. Это исключает усадку, растрескивание и перекосы стен после монтажа.', 2),
('Можно ли изменить планировку готового проекта из каталога?', 'Да, любой типовой проект из каталога можно адаптировать под ваш участок: переместить перегородки, добавить террасу, изменить расположение окон или выбрать другой тип фундамента и кровли.', 3),
('Входит ли фундамент и доставка в стоимость на сайте?', 'Базовая цена проекта включает домокомплект и стандартную сборку. На странице каждого объекта вы можете выбрать нужный тип фундамента, кровли и отделки, а доставка рассчитывается по себестоимости (в 1,5 раза ниже рыночной за счёт собственного автопарка).', 4),
('Какая гарантия предоставляется на постройки?', 'На несущую конструкцию и строительно-монтажные работы действует официальная гарантия по договору от 7 до 15 лет в зависимости от выбранного материала.', 5);

INSERT INTO company_info (section, info_key, label, value, sort_order) VALUES
('stats', 'years', 'лет', 'Работаем на рынке России с 1998 года', 1),
('stats', 'positions', '300+', 'Позиций различных строений', 2),
('stats', 'moisture', 'до 7%', 'Влажность просушенного дерева, что соответствует нормативам ГОСТ', 3),
('stats', 'delivery', 'в 1,5 раза', 'Стоимость доставки ниже рыночной', 4),

('quote', 'director_name', 'Точилов Александр Николаевич', 'Цитата о компании, пару слов от самого лица компании. Цитата о компании, пару слов от самого лица компании.', 1),
('quote', 'video_label', 'Посмотреть короткое видео о компании (2:42 мин)', 'https://www.youtube.com/embed/dQw4w9WgXcQ', 2),

('contacts', 'phone_main', 'Основной телефон', '+7 (495) 175-56-30', 1),
('contacts', 'phone_sales', 'Отдел продаж', '+7 (926) 188-55-66', 2),
('contacts', 'phone_logistics', 'Отдел логистики', '+7 (916) 704-37-77', 3),
('contacts', 'email_sales', 'Отдел продаж', 'sales.tokarmebel@gmail.com', 4),
('contacts', 'email_logistics', 'Отдел логистики', 'logistics.tokarmebel@gmail.com', 5),
('contacts', 'schedule_weekdays', 'Пн. - Пт.', 'с 9:00 до 18:00', 6),
('contacts', 'schedule_weekend', 'Сб. - Вс.', 'Выходной (по записи)', 7),
('contacts', 'address', 'Адрес офиса', 'Россия, г. Москва, Ленинградский проспект, д. 47, ТЦ «Стиль»', 8),

('requisites', 'company_name', 'Наименование компании:', 'Tokar Mebel', 1),
('requisites', 'kpp', 'КПП:', '771401001', 2),
('requisites', 'bik', 'БИК:', '044525225', 3),
('requisites', 'legal_address', 'Юридический адрес:', 'г. Москва, ТЦ «Стиль»', 4),
('requisites', 'inn', 'ИНН:', '7714849201', 5),
('requisites', 'corr_account', 'Корреспондентский счет:', '30101810400000000225', 6),
('requisites', 'ogrn', 'Регистрационный номер:', '1157746382910', 7),
('requisites', 'account', 'Расчетный счет:', '40702810938000148295', 8),

('production_photos', 'p1', 'Цех профилирования бруса', '/images/struct-3-prod.png', 1),
('production_photos', 'p2', 'Камеры сушки древесины', '/images/struct-4-mount.png', 2),
('production_photos', 'p3', 'Контрольная сборка элементов', '/images/about-house.png', 3),
('production_photos', 'p4', 'Отгрузка готового домокомплекта', '/images/struct-slider.png', 4),

('seo', 'title', 'Заголовок текста для СЕО', E'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. In fermentum posuere urna nec. Tincidunt eget nullam non nisi est sit amet facilisis magna. Faucibus vitae aliquet nec ullamcorper sit amet risus.\n\nAliquet nec ullamcorper sit amet risus nullam. Adipiscing elit pellentesque habitant morbi tristique senectus et netus. Commodo viverra maecenas accumsan lacus vel facilisis.\n\nTempor orci eu lobortis elementum nibh tellus molestie nunc non. Enim facilisis gravida neque convallis a.', 1);

INSERT INTO consultations (user_id, name, phone, email, subject, message, source, status) VALUES
(2, 'Демо Клиент', '+7 (926) 188-55-66', 'user@tokarmebel.com', 'Консультация по проекту Bavaria', 'Подскажите стоимость доставки в Московскую область.', 'contacts_form', 'in_progress'),
(NULL, 'Андрей Соколов', '+7 (915) 442-19-80', 'andrey.s@example.com', 'Индивидуальный проект бани', 'Нужна баня 6x8 с террасой под ключ.', 'popup_modal', 'new');

INSERT INTO project_orders (user_id, building_id, customer_name, phone, email, selected_options, total_price, comment, status) VALUES
(2, 1, 'Демо Клиент', '+7 (926) 188-55-66', 'user@tokarmebel.com', '[{"group":"Фундамент","name":"Ленточный монолитный (база)","price_delta":0},{"group":"Кровля","name":"Фальцевая кровля","price_delta":205000}]', 2605000, 'Прошу подготовить смету и график работ.', 'new');
