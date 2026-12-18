import { ensureSchema, getSql } from './products.js';

function parseItems(value) {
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

function parseStock(value) {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value;
  try {
    const parsed = JSON.parse(value || '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

/** Saves a pending order before the M-Pesa prompt is sent. Returns null when no DB is set. */
export async function createPendingOrder({ orderRef, customer, items, total }) {
  const sql = getSql();
  if (!sql) return null;
  await ensureSchema();
  const c = customer || {};
  await sql`
    INSERT INTO orders
      (order_ref, customer_name, phone, email, address, city, notes, items, total, status, payment_method)
    VALUES
      (${orderRef}, ${String(c.fullName || '').slice(0, 120)}, ${String(c.phone || '').slice(0, 30)},
       ${String(c.email || '').slice(0, 160)}, ${String(c.address || '').slice(0, 240)},
       ${String(c.city || '').slice(0, 80)}, ${String(c.notes || '').slice(0, 240)},
       ${JSON.stringify(items)}::jsonb, ${total}, 'pending', 'mpesa')
  `;
  return orderRef;
}

export async function setOrderCheckout(orderRef, checkoutRequestId, merchantRequestId) {
  const sql = getSql();
  if (!sql) return;
  await ensureSchema();
  await sql`
    UPDATE orders
    SET checkout_request_id = ${checkoutRequestId || null},
        merchant_request_id = ${merchantRequestId || null}
    WHERE order_ref = ${orderRef}
  `;
}

export async function markOrderStkFailed(orderRef) {
  const sql = getSql();
  if (!sql) return;
  await ensureSchema();
  await sql`
    UPDATE orders SET status = 'failed', result_code = 'stk_rejected'
    WHERE order_ref = ${orderRef} AND status = 'pending'
  `;
}

async function decreaseStock(sql, items) {
  for (const it of items) {
    const id = String(it.id || '');
    const size = String(it.size || '');
    const qty = Math.max(0, Math.floor(Number(it.quantity) || 0));
    if (!id || !size || !qty) continue;

    const rows = await sql`SELECT stock FROM products WHERE id = ${id} LIMIT 1`;
    if (!rows.length) continue;
    const stock = parseStock(rows[0].stock);
    const current = Math.max(0, Math.floor(Number(stock[size]) || 0));
    stock[size] = Math.max(0, current - qty);
    await sql`
      UPDATE products SET stock = ${JSON.stringify(stock)}::jsonb, updated_at = now()
      WHERE id = ${id}
    `;
  }
}

/**
 * Marks an order paid once. The first caller (status check or callback)
 * decreases stock. A later call can only add the M-Pesa receipt.
 */
export async function markOrderPaid(checkoutRequestId, receipt = null) {
  const sql = getSql();
  if (!sql || !checkoutRequestId) return;
  await ensureSchema();

  const rows = await sql`
    UPDATE orders
    SET status = 'paid',
        result_code = '0',
        paid_at = COALESCE(paid_at, now()),
        mpesa_receipt = COALESCE(${receipt}, mpesa_receipt)
    WHERE checkout_request_id = ${checkoutRequestId} AND status <> 'paid'
    RETURNING items
  `;

  if (rows.length) {
    const items = parseItems(rows[0].items);
    try {
      await decreaseStock(sql, items);
    } catch (err) {
      console.error('[orders] stock update failed', err);
    }
  } else if (receipt) {
    await sql`
      UPDATE orders SET mpesa_receipt = ${receipt}
      WHERE checkout_request_id = ${checkoutRequestId} AND mpesa_receipt IS NULL
    `;
  }
}

export async function markOrderFailed(checkoutRequestId, resultCode) {
  const sql = getSql();
  if (!sql || !checkoutRequestId) return;
  await ensureSchema();
  const code = String(resultCode ?? '');
  const status = code === '1032' ? 'cancelled' : 'failed';
  await sql`
    UPDATE orders
    SET status = ${status}, result_code = ${code}
    WHERE checkout_request_id = ${checkoutRequestId} AND status = 'pending'
  `;
}

/** Handles the body Daraja posts to /api/mpesa/callback. */
export async function applyStkCallback(callback) {
  if (!callback || !callback.CheckoutRequestID) return;
  const checkoutRequestId = String(callback.CheckoutRequestID);
  const resultCode = String(callback.ResultCode ?? '');

  if (resultCode === '0') {
    const meta = callback.CallbackMetadata?.Item || [];
    const receiptItem = meta.find((i) => i.Name === 'MpesaReceiptNumber');
    const receipt = receiptItem?.Value ? String(receiptItem.Value) : null;
    await markOrderPaid(checkoutRequestId, receipt);
  } else {
    await markOrderFailed(checkoutRequestId, resultCode);
  }
}

export function normalizeOrder(row) {
  return {
    orderRef: row.order_ref,
    customerName: row.customer_name || '',
    phone: row.phone || '',
    email: row.email || '',
    address: row.address || '',
    city: row.city || '',
    notes: row.notes || '',
    items: parseItems(row.items),
    total: Number(row.total) || 0,
    status: row.status || 'pending',
    paymentMethod: row.payment_method || 'mpesa',
    mpesaReceipt: row.mpesa_receipt || '',
    resultCode: row.result_code || '',
    createdAt: row.created_at,
    paidAt: row.paid_at,
  };
}