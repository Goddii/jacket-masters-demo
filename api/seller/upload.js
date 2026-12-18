import crypto from 'node:crypto';
import { readJson, sendJson } from '../_lib/mpesa.js';
import { requireSeller } from '../_lib/auth.js';

const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

/**
 * POST /api/seller/upload
 * Body: { dataUrl } — a base64 image from the seller form.
 * Uploads the image to Cloudinary with a signed request.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Use POST.' });
  }

  const seller = requireSeller(req, res, sendJson);
  if (!seller) return;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME || '';
  const apiKey = process.env.CLOUDINARY_API_KEY || '';
  const apiSecret = process.env.CLOUDINARY_API_SECRET || '';
  const missing = [];
  if (!cloudName) missing.push('CLOUDINARY_CLOUD_NAME');
  if (!apiKey) missing.push('CLOUDINARY_API_KEY');
  if (!apiSecret) missing.push('CLOUDINARY_API_SECRET');
  if (missing.length) {
    return sendJson(res, 503, {
      ok: false,
      error: `Cloudinary is not configured. Missing: ${missing.join(', ')}`,
    });
  }

  const body = await readJson(req);
  const dataUrl = String(body.dataUrl || '');
  const match = dataUrl.match(/^data:image\/(png|jpe?g|webp);base64,([a-z0-9+/=\s]+)$/i);
  if (!match) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Upload a PNG, JPG or WebP image.',
    });
  }

  const buffer = Buffer.from(match[2], 'base64');
  if (!buffer.length) {
    return sendJson(res, 400, { ok: false, error: 'The image file is empty.' });
  }
  if (buffer.length > MAX_IMAGE_BYTES) {
    return sendJson(res, 413, {
      ok: false,
      error: 'The image is too large. Use an image under 4 MB.',
    });
  }

  const ext = match[1].toLowerCase() === 'jpeg' ? 'jpg' : match[1].toLowerCase();
  const mime = ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
  const timestamp = Math.floor(Date.now() / 1000);
  const folder = 'jacket-masters/products';

  const toSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto.createHash('sha1').update(toSign).digest('hex');

  const form = new FormData();
  form.append('file', new Blob([buffer], { type: mime }), `product-${timestamp}.${ext}`);
  form.append('api_key', apiKey);
  form.append('timestamp', String(timestamp));
  form.append('signature', signature);
  form.append('folder', folder);

  try {
    const upRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
      { method: 'POST', body: form },
    );
    const data = await upRes.json().catch(() => ({}));

    if (!upRes.ok || !data.secure_url) {
      return sendJson(res, 502, {
        ok: false,
        error: data?.error?.message || 'Cloudinary could not upload the image.',
      });
    }

    // Ask Cloudinary to serve a smaller, auto-format version on the site.
    const url = String(data.secure_url).replace(
      '/upload/',
      '/upload/f_auto,q_auto,w_1200,c_limit/',
    );

    return sendJson(res, 200, {
      ok: true,
      url,
      publicId: data.public_id || '',
      width: data.width || 0,
      height: data.height || 0,
    });
  } catch (err) {
    return sendJson(res, 502, {
      ok: false,
      error: err?.message || 'Could not reach Cloudinary.',
    });
  }
}