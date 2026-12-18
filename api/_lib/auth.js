import crypto from 'node:crypto';

const COOKIE_NAME = 'jm_seller';
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60; // 7 days

function secret() {
  return process.env.SELLER_SESSION_SECRET || '';
}

export function sellerConfigMissing() {
  const missing = [];
  if (!process.env.SELLER_EMAIL) missing.push('SELLER_EMAIL');
  if (!process.env.SELLER_PASSWORD) missing.push('SELLER_PASSWORD');
  if (!process.env.SELLER_SESSION_SECRET) missing.push('SELLER_SESSION_SECRET');
  return missing;
}

function sign(payload) {
  return crypto.createHmac('sha256', secret()).update(payload).digest('base64url');
}

export function safeEqual(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

export function createToken(email) {
  const payload = Buffer.from(
    JSON.stringify({ sub: email, exp: Date.now() + MAX_AGE_SECONDS * 1000 }),
  ).toString('base64url');
  return `${payload}.${sign(payload)}`;
}

export function verifyToken(token) {
  if (!token || !secret()) return null;
  const [payload, sig] = String(token).split('.');
  if (!payload || !sig) return null;

  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
}

function getCookie(req, name) {
  const raw = req.headers?.cookie || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    if (part.slice(0, idx).trim() === name) {
      try {
        return decodeURIComponent(part.slice(idx + 1).trim());
      } catch {
        return part.slice(idx + 1).trim();
      }
    }
  }
  return '';
}

export function getSeller(req) {
  const data = verifyToken(getCookie(req, COOKIE_NAME));
  return data ? { email: data.sub } : null;
}

/** Returns the seller, or sends 401 and returns null. */
export function requireSeller(req, res, sendJson) {
  const seller = getSeller(req);
  if (!seller) {
    sendJson(res, 401, { ok: false, error: 'Please log in as the seller.' });
    return null;
  }
  return seller;
}

export function setSessionCookie(res, token) {
  const secure =
    process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${MAX_AGE_SECONDS}${
      secure ? '; Secure' : ''
    }`,
  );
}

export function clearSessionCookie(res) {
  const secure =
    process.env.NODE_ENV === 'production' || process.env.VERCEL === '1';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${secure ? '; Secure' : ''}`,
  );
}