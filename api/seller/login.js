import { readJson, sendJson } from '../_lib/mpesa.js';
import {
  createToken,
  safeEqual,
  sellerConfigMissing,
  setSessionCookie,
} from '../_lib/auth.js';

/** POST /api/seller/login  Body: { email, password } */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Use POST.' });
  }

  const missing = sellerConfigMissing();
  if (missing.length) {
    return sendJson(res, 503, {
      ok: false,
      error: `Seller login is not configured. Missing: ${missing.join(', ')}`,
    });
  }

  const body = await readJson(req);
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const expectedEmail = String(process.env.SELLER_EMAIL || '').trim().toLowerCase();
  const expectedPassword = String(process.env.SELLER_PASSWORD || '');

  const ok = safeEqual(email, expectedEmail) & safeEqual(password, expectedPassword);
  if (!ok) {
    return sendJson(res, 401, { ok: false, error: 'Wrong email or password.' });
  }

  setSessionCookie(res, createToken(expectedEmail));
  return sendJson(res, 200, { ok: true, email: process.env.SELLER_EMAIL });
}