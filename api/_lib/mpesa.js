/**
 * Shared helpers for the M-Pesa Daraja API (STK push).
 * Runs only on the server (Vercel function or Vite dev middleware).
 * Never import this file from client code — it reads secret env vars.
 */

export function mpesaEnv() {
  return (process.env.MPESA_ENV || 'sandbox').toLowerCase();
}

export function baseUrl() {
  return mpesaEnv() === 'production'
    ? 'https://api.safaricom.co.ke'
    : 'https://sandbox.safaricom.co.ke';
}

export function getConfig() {
  const cfg = {
    consumerKey: process.env.MPESA_CONSUMER_KEY || '',
    consumerSecret: process.env.MPESA_CONSUMER_SECRET || '',
    shortcode: process.env.MPESA_SHORTCODE || '',
    passkey: process.env.MPESA_PASSKEY || '',
    callbackUrl: process.env.MPESA_CALLBACK_URL || '',
    transactionType: process.env.MPESA_TRANSACTION_TYPE || 'CustomerPayBillOnline',
  };

  const missing = [];
  if (!cfg.consumerKey) missing.push('MPESA_CONSUMER_KEY');
  if (!cfg.consumerSecret) missing.push('MPESA_CONSUMER_SECRET');
  if (!cfg.shortcode) missing.push('MPESA_SHORTCODE');
  if (!cfg.passkey) missing.push('MPESA_PASSKEY');
  if (!cfg.callbackUrl) missing.push('MPESA_CALLBACK_URL');

  return { cfg, missing };
}

/** Daraja expects local Nairobi time (UTC+3) as YYYYMMDDHHmmss. */
export function timestamp() {
  const d = new Date(Date.now() + 3 * 60 * 60 * 1000);
  const p = (n) => String(n).padStart(2, '0');
  return (
    d.getUTCFullYear() +
    p(d.getUTCMonth() + 1) +
    p(d.getUTCDate()) +
    p(d.getUTCHours()) +
    p(d.getUTCMinutes()) +
    p(d.getUTCSeconds())
  );
}

export function password(shortcode, passkey, ts) {
  return Buffer.from(`${shortcode}${passkey}${ts}`).toString('base64');
}

let tokenCache = { token: '', expiresAt: 0 };

export async function getAccessToken(cfg) {
  if (tokenCache.token && Date.now() < tokenCache.expiresAt) {
    return tokenCache.token;
  }

  const auth = Buffer.from(`${cfg.consumerKey}:${cfg.consumerSecret}`).toString(
    'base64',
  );

  const res = await fetch(
    `${baseUrl()}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${auth}` } },
  );

  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.access_token) {
    throw new Error(
      data.errorMessage || data.error_description || 'Could not get M-Pesa access token.',
    );
  }

  tokenCache = {
    token: data.access_token,
    expiresAt: Date.now() + (Number(data.expires_in || 3599) - 60) * 1000,
  };
  return tokenCache.token;
}

/** Accepts 07XXXXXXXX, 01XXXXXXXX, 254XXXXXXXXX, +254XXXXXXXXX, 7XXXXXXXX. */
export function normalizePhone(raw) {
  let s = String(raw || '').replace(/[^\d+]/g, '');
  if (s.startsWith('+')) s = s.slice(1);
  if (s.startsWith('0')) s = '254' + s.slice(1);
  else if (s.startsWith('7') || s.startsWith('1')) s = '254' + s;
  return /^254(7|1)\d{8}$/.test(s) ? s : null;
}

export function parseAmount(str) {
  return Number(String(str).replace(/[^0-9]/g, '')) || 0;
}

export async function readJson(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function sendJson(res, status, body) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

export const RESULT_MESSAGES = {
  '0': 'Payment received.',
  '1': 'Not enough money in the M-Pesa account.',
  '1001': 'Another transaction is in progress. Wait and try again.',
  '1012': 'The payment could not be completed.',
  '1019': 'The request expired. Try again.',
  '1032': 'You cancelled the payment on your phone.',
  '1037': 'The M-Pesa request timed out. Try again.',
  '2001': 'Wrong M-Pesa PIN.',
  '9999': 'M-Pesa is busy. Try again.',
};

export function resultMessage(code, fallback) {
  return RESULT_MESSAGES[String(code)] || fallback || 'The payment did not go through.';
}