import { sendJson } from '../_lib/mpesa.js';
import { getSeller } from '../_lib/auth.js';

/** GET /api/seller/session */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Use GET.' });
  }
  const seller = getSeller(req);
  return sendJson(res, 200, {
    ok: true,
    loggedIn: Boolean(seller),
    email: seller?.email || '',
  });
}