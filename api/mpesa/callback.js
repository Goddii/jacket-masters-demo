import { readJson, sendJson } from '../_lib/mpesa.js';
import { applyStkCallback } from '../_lib/orders.js';

/**
 * POST /api/mpesa/callback
 * Daraja calls this URL from its servers with the final result.
 * Saves the receipt, marks the order paid and reduces stock.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Use POST.' });
  }

  const body = await readJson(req);
  const callback = body?.Body?.stkCallback;

  if (callback) {
    console.log('[mpesa callback]', JSON.stringify(callback));
    try {
      await applyStkCallback(callback);
    } catch (err) {
      console.error('[mpesa callback] could not update order', err);
    }
  }

  // Daraja expects a 200 response with this shape.
  return sendJson(res, 200, { ResultCode: 0, ResultDesc: 'Accepted' });
}