import { neon } from '@neondatabase/serverless';
import { jackets } from '../../src/data/jackets.js';

const DEFAULT_GRADIENT = ['#3a3841', '#2b2a31', '#1e1d23', '#0d0c10'];
const DEFAULT_DESCRIPTION =
  'Lightweight warmth with a clean, modern silhouette. Designed to elevate even the simplest outfit. Ships across Kenya with free delivery in Nairobi.';

let sqlClient = null;

export function getSql() {
  if (!process.env.DATABASE_URL) return null;
  if (!sqlClient) sqlClient = neon(process.env.DATABASE_URL);
  return sqlClient;
}

export function databaseMissingMessage() {
  return 'Database is not configured. Add DATABASE_URL to your environment.';
}

function requireSql() {
  const sql = getSql();
  if (!sql) throw new Error(databaseMissingMessage());
  return sql;
}

function parseJsonArray(value) {
  if (Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function parseJsonObject(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  if (typeof value === 'string') {
    try {
      const parsed = JSON.parse(value);
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }
  return {};
}

function parsePriceString(str) {
  return Number(String(str || '').replace(/[^0-9]/g, '')) || 0;
}

/** The four demo jackets, used before the database is set up and as seed data. */
export function staticProducts() {
  return jackets.map((j, i) => {
    const sizes = j.sizes.map(String);
    return {
      id: j.id,
      name: j.name,
      color: j.color || '',
      price: parsePriceString(j.price),
      compareAt: parsePriceString(j.compareAt) || null,
      sizes,
      stock: Object.fromEntries(sizes.map((s) => [s, 5])),
      tagline: Array.isArray(j.tagline) ? j.tagline.map(String) : [],
      chip: j.chip || '',
      gradient: Array.isArray(j.gradient) && j.gradient.length === 4 ? j.gradient : DEFAULT_GRADIENT,
      description: DEFAULT_DESCRIPTION,
      image: j.image || '',
      imagePublicId: '',
      active: true,
      sortOrder: i,
    };
  });
}

export function normalizeProduct(row) {
  const sizes = parseJsonArray(row.sizes).map(String);
  const rawStock = parseJsonObject(row.stock);
  const stock = {};
  for (const size of sizes) {
    const qty = Number(rawStock[size]);
    stock[size] = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 0;
  }
  const gradient = parseJsonArray(row.gradient);
  const tagline = parseJsonArray(row.tagline).map(String);

  return {
    id: row.id,
    name: row.name,
    color: row.color || '',
    price: Number(row.price) || 0,
    compareAt: row.compare_at == null ? null : Number(row.compare_at),
    sizes,
    stock,
    tagline: tagline.length ? tagline : ['', ''],
    chip: row.chip || '',
    gradient: gradient.length === 4 ? gradient : DEFAULT_GRADIENT,
    description: row.description || '',
    image: row.image || '',
    imagePublicId: row.image_public_id || '',
    active: row.active !== false,
    sortOrder: Number(row.sort_order) || 0,
  };
}

let schemaPromise = null;

async function initSchema(sql) {
  await sql`
    CREATE TABLE IF NOT EXISTS products (
      id text PRIMARY KEY,
      name text NOT NULL,
      color text NOT NULL DEFAULT '',
      price integer NOT NULL,
      compare_at integer,
      sizes jsonb NOT NULL DEFAULT '[]'::jsonb,
      stock jsonb NOT NULL DEFAULT '{}'::jsonb,
      tagline jsonb NOT NULL DEFAULT '[]'::jsonb,
      chip text NOT NULL DEFAULT '',
      gradient jsonb NOT NULL DEFAULT '["#3a3841","#2b2a31","#1e1d23","#0d0c10"]'::jsonb,
      description text NOT NULL DEFAULT '',
      image text NOT NULL DEFAULT '',
      image_public_id text NOT NULL DEFAULT '',
      active boolean NOT NULL DEFAULT true,
      sort_order integer NOT NULL DEFAULT 0,
      created_at timestamptz NOT NULL DEFAULT now(),
      updated_at timestamptz NOT NULL DEFAULT now()
    )
  `;

  await sql`
    CREATE TABLE IF NOT EXISTS orders (
      id serial PRIMARY KEY,
      order_ref text UNIQUE NOT NULL,
      customer_name text NOT NULL DEFAULT '',
      phone text NOT NULL DEFAULT '',
      email text NOT NULL DEFAULT '',
      address text NOT NULL DEFAULT '',
      city text NOT NULL DEFAULT '',
      notes text NOT NULL DEFAULT '',
      items jsonb NOT NULL DEFAULT '[]'::jsonb,
      total integer NOT NULL,
      status text NOT NULL DEFAULT 'pending',
      payment_method text NOT NULL DEFAULT 'mpesa',
      checkout_request_id text,
      merchant_request_id text,
      result_code text,
      mpesa_receipt text,
      created_at timestamptz NOT NULL DEFAULT now(),
      paid_at timestamptz
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS orders_checkout_request_idx
    ON orders (checkout_request_id)
  `;

  const countRows = await sql`SELECT COUNT(*)::int AS n FROM products`;
  if ((countRows[0]?.n ?? 0) === 0) {
    let i = 0;
    for (const p of staticProducts()) {
      await sql`
        INSERT INTO products
          (id, name, color, price, compare_at, sizes, stock, tagline, chip, gradient, description, image, sort_order)
        VALUES
          (${p.id}, ${p.name}, ${p.color}, ${p.price}, ${p.compareAt},
           ${JSON.stringify(p.sizes)}::jsonb, ${JSON.stringify(p.stock)}::jsonb,
           ${JSON.stringify(p.tagline)}::jsonb, ${p.chip},
           ${JSON.stringify(p.gradient)}::jsonb, ${p.description}, ${p.image}, ${i})
        ON CONFLICT (id) DO NOTHING
      `;
      i += 1;
    }
  }
}

/** Creates tables and seeds the first products if needed. Returns false when no DB is set. */
export async function ensureSchema() {
  const sql = getSql();
  if (!sql) return false;
  if (!schemaPromise) {
    schemaPromise = initSchema(sql).catch((err) => {
      schemaPromise = null;
      throw err;
    });
  }
  await schemaPromise;
  return true;
}

/**
 * Customer-facing catalog. Uses the database when DATABASE_URL is set,
 * otherwise returns the static demo jackets so the shop still works.
 */
export async function listProducts({ activeOnly = true } = {}) {
  const sql = getSql();
  if (!sql) return staticProducts();
  await ensureSchema();
  const rows = activeOnly
    ? await sql`SELECT * FROM products WHERE active = true ORDER BY sort_order ASC, created_at ASC`
    : await sql`SELECT * FROM products ORDER BY sort_order ASC, created_at ASC`;
  return rows.map(normalizeProduct);
}

export async function getProduct(id) {
  const sql = requireSql();
  await ensureSchema();
  const rows = await sql`SELECT * FROM products WHERE id = ${id} LIMIT 1`;
  return rows.length ? normalizeProduct(rows[0]) : null;
}

function toInt(value) {
  if (value === '' || value === null || value === undefined) return NaN;
  const n = Number(value);
  return Number.isFinite(n) ? Math.floor(n) : NaN;
}

function slugify(value) {
  return String(value || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

const HEX_RE = /^#[0-9a-f]{6}$/i;

export function validateProductInput(body) {
  const errors = {};
  const input = body && typeof body === 'object' ? body : {};

  const name = String(input.name || '').trim();
  if (!name) errors.name = 'Name is required.';

  const price = toInt(input.price);
  if (!Number.isFinite(price) || price < 1) errors.price = 'Enter a price of 1 or more.';

  let compareAt = null;
  if (input.compareAt !== '' && input.compareAt !== null && input.compareAt !== undefined) {
    compareAt = toInt(input.compareAt);
    if (!Number.isFinite(compareAt) || compareAt < 1) {
      errors.compareAt = 'Compare-at price must be a positive number or empty.';
    }
  }

  const sizes = [
    ...new Set(
      (Array.isArray(input.sizes) ? input.sizes : String(input.sizes || '').split(','))
        .map((s) => String(s).trim())
        .filter(Boolean),
    ),
  ];
  if (!sizes.length) errors.sizes = 'Add at least one size, for example 38, 40, 42.';
  if (sizes.length > 20) errors.sizes = 'Use 20 sizes or fewer.';

  const rawStock = input.stock && typeof input.stock === 'object' ? input.stock : {};
  const stock = {};
  for (const size of sizes) {
    const qty = toInt(rawStock[size] ?? 0);
    if (!Number.isFinite(qty) || qty < 0) {
      errors.stock = 'Stock must be 0 or more for every size.';
      break;
    }
    if (qty > 100000) {
      errors.stock = 'Stock number is too large.';
      break;
    }
    stock[size] = qty;
  }

  const rawGradient = Array.isArray(input.gradient) ? input.gradient : [];
  const gradient = DEFAULT_GRADIENT.map((fallback, i) => {
    const c = String(rawGradient[i] || '');
    return HEX_RE.test(c) ? c : fallback;
  });

  const rawTagline = Array.isArray(input.tagline) ? input.tagline : [];
  const tagline = [String(rawTagline[0] || '').trim(), String(rawTagline[1] || '').trim()];

  const image = String(input.image || '').trim();
  if (!image) errors.image = 'Upload a product image.';
  else if (!/^https?:\/\//i.test(image) && !image.startsWith('/')) {
    errors.image = 'Image address is not valid.';
  }

  const id = slugify(input.id || name);
  if (!id) errors.id = 'Product ID could not be made. Add a name with letters or numbers.';

  return {
    errors,
    data: {
      id,
      name: name.slice(0, 120),
      color: String(input.color || '').trim().slice(0, 80),
      price,
      compareAt,
      sizes,
      stock,
      tagline,
      chip: String(input.chip || '').trim().slice(0, 40),
      gradient,
      description: String(input.description || '').trim().slice(0, 1200),
      image,
      imagePublicId: String(input.imagePublicId || '').trim().slice(0, 200),
    },
  };
}

export async function createProduct(body) {
  const sql = requireSql();
  await ensureSchema();
  const { errors, data } = validateProductInput(body);
  if (Object.keys(errors).length) return { errors };

  const existing = await sql`SELECT id FROM products WHERE id = ${data.id} LIMIT 1`;
  if (existing.length) {
    return {
      errors: { id: 'A product with this ID already exists. Use a different name or ID.' },
    };
  }

  const maxRows = await sql`SELECT COALESCE(MAX(sort_order), 0)::int AS m FROM products`;
  const sortOrder = (maxRows[0]?.m ?? 0) + 1;

  const rows = await sql`
    INSERT INTO products
      (id, name, color, price, compare_at, sizes, stock, tagline, chip, gradient,
       description, image, image_public_id, active, sort_order)
    VALUES
      (${data.id}, ${data.name}, ${data.color}, ${data.price}, ${data.compareAt},
       ${JSON.stringify(data.sizes)}::jsonb, ${JSON.stringify(data.stock)}::jsonb,
       ${JSON.stringify(data.tagline)}::jsonb, ${data.chip},
       ${JSON.stringify(data.gradient)}::jsonb, ${data.description}, ${data.image},
       ${data.imagePublicId}, true, ${sortOrder})
    RETURNING *
  `;
  return { product: normalizeProduct(rows[0]) };
}

export async function updateProduct(id, body) {
  const sql = requireSql();
  await ensureSchema();
  const { errors, data } = validateProductInput({ ...(body || {}), id });
  if (Object.keys(errors).length) return { errors };

  const rows = await sql`
    UPDATE products SET
      name = ${data.name},
      color = ${data.color},
      price = ${data.price},
      compare_at = ${data.compareAt},
      sizes = ${JSON.stringify(data.sizes)}::jsonb,
      stock = ${JSON.stringify(data.stock)}::jsonb,
      tagline = ${JSON.stringify(data.tagline)}::jsonb,
      chip = ${data.chip},
      gradient = ${JSON.stringify(data.gradient)}::jsonb,
      description = ${data.description},
      image = ${data.image},
      image_public_id = ${data.imagePublicId},
      updated_at = now()
    WHERE id = ${id}
    RETURNING *
  `;
  if (!rows.length) return { notFound: true };
  return { product: normalizeProduct(rows[0]) };
}