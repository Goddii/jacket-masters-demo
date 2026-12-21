import { sendJson, readJson } from '../_lib/mpesa.js';
import { requireSeller } from '../_lib/auth.js';
import { ensureSchema, getSql } from '../_lib/products.js';
import { normalizeOrder } from '../_lib/orders.js';

const ALLOWED_STATUSES = new Set([
  'pending',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
  'failed',
]);

export default async function handler(req, res) {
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

    if (req.method === 'GET') {
      const status = String(req.query?.status || '').trim();
      const rows = status && ALLOWED_STATUSES.has(status)
        ? await sql`SELECT * FROM orders WHERE status = ${status} ORDER BY created_at DESC LIMIT 100`
        : await sql`SELECT * FROM orders ORDER BY created_at DESC LIMIT 100`;
      return sendJson(res, 200, {
        ok: true,
        orders: rows.map(normalizeOrder),
      });
    }

    if (req.method === 'PUT' || req.method === 'PATCH') {
      const body = await readJson(req);
      const orderRef = String(body?.orderRef || '').trim();
      const status = String(body?.status || '').trim();
      if (!orderRef) {
        return sendJson(res, 400, { ok: false, error: 'Missing order reference.' });
      }
      if (!ALLOWED_STATUSES.has(status)) {
        return sendJson(res, 400, { ok: false, error: 'Status is not valid.' });
      }

      const rows = await sql`
        UPDATE orders
        SET status = ${status},
            paid_at = CASE WHEN ${status} = 'delivered' AND paid_at IS NULL THEN now() ELSE paid_at END
        WHERE order_ref = ${orderRef}
        RETURNING *
      `;
      if (!rows.length) {
        return sendJson(res, 404, { ok: false, error: 'Order not found.' });
      }
      return sendJson(res, 200, { ok: true, order: normalizeOrder(rows[0]) });
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
  } catch (err) {
    return sendJson(res, 500, {
      ok: false,
      error: err?.message || 'Could not handle the order request.',
    });
  }
}