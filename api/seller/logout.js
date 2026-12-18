import { sendJson } from '../_lib/mpesa.js';
import { clearSessionCookie } from '../_lib/auth.js';

/** POST /api/seller/logout */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Use POST.' });
  }
  clearSessionCookie(res);
  return sendJson(res, 200, { ok: true });
}