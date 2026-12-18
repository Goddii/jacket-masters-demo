import { sendJson } from '../_lib/mpesa.js';
import { requireSeller } from '../_lib/auth.js';
import { ensureSchema, getSql, listProducts } from '../_lib/products.js';
import { normalizeOrder } from '../_lib/orders.js';

/**
 * GET /api/seller/overview
 * Seller-only. Returns sales totals, top products, recent orders and products.
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Use GET.' });
  }

  const seller = requireSeller(req, res, sendJson);
  if (!seller) return;

  const sql = getSql();
  if (!sql) {
    return sendJson(res, 503, {
      ok: false,
      error: 'Database is not configured. Add DATABASE_URL to your environment.',
    });
  }

  try {
    await ensureSchema();

    const salesRows = await sql`
      SELECT
        COALESCE(SUM(total), 0)::int AS revenue,
        COUNT(*)::int AS orders,
        COALESCE(
          SUM((
            SELECT COALESCE(SUM((it->>'quantity')::int), 0)
            FROM jsonb_array_elements(items) AS it
          )),
          0
        )::int AS units
      FROM orders
      WHERE status = 'paid'
    `;

    const pendingRows = await sql`
      SELECT COUNT(*)::int AS n FROM orders WHERE status = 'pending'
    `;

    const topRows = await sql`
      SELECT
        it->>'id' AS id,
        MAX(it->>'name') AS name,
        SUM((it->>'quantity')::int)::int AS units,
        SUM((it->>'price')::int * (it->>'quantity')::int)::int AS revenue
      FROM orders, jsonb_array_elements(items) AS it
      WHERE status = 'paid'
      GROUP BY 1
      ORDER BY revenue DESC
      LIMIT 10
    `;

    const orderRows = await sql`
      SELECT * FROM orders ORDER BY created_at DESC LIMIT 30
    `;

    const products = await listProducts({ activeOnly: false });
    const sales = salesRows[0] || {};

    return sendJson(res, 200, {
      ok: true,
      stats: {
        revenue: Number(sales.revenue) || 0,
        paidOrders: Number(sales.orders) || 0,
        unitsSold: Number(sales.units) || 0,
        pendingOrders: Number(pendingRows[0]?.n) || 0,
      },
      topProducts: topRows.map((r) => ({
        id: r.id,
        name: r.name,
        units: Number(r.units) || 0,
        revenue: Number(r.revenue) || 0,
      })),
      recentOrders: orderRows.map(normalizeOrder),
      products,
      seller: seller.email,
    });
  } catch (err) {
    return sendJson(res, 500, {
      ok: false,
      error: err?.message || 'Could not load the seller dashboard.',
    });
  }
}