import { readJson, sendJson } from './_lib/mpesa.js';
import { requireSeller } from './_lib/auth.js';
import {
  createProduct,
  listProducts,
  updateProduct,
} from './_lib/products.js';

function firstError(errors) {
  const keys = Object.keys(errors || {});
  return keys.length ? errors[keys[0]] : 'Invalid product details.';
}

function errorStatus(err) {
  return /not configured/i.test(err?.message || '') ? 503 : 500;
}

/**
 * GET    /api/products           public catalog (active products)
 * POST   /api/products           seller: add a product
 * PUT    /api/products?id=...    seller: update price, stock or details
 */
export default async function handler(req, res) {
  try {
    if (req.method === 'GET') {
      const products = await listProducts({ activeOnly: true });
      return sendJson(res, 200, { ok: true, products });
    }

    if (req.method === 'POST') {
      const seller = requireSeller(req, res, sendJson);
      if (!seller) return;
      const body = await readJson(req);
      const result = await createProduct(body);
      if (result.errors) {
        return sendJson(res, 400, {
          ok: false,
          error: firstError(result.errors),
          errors: result.errors,
        });
      }
      return sendJson(res, 201, { ok: true, product: result.product });
    }

    if (req.method === 'PUT') {
      const seller = requireSeller(req, res, sendJson);
      if (!seller) return;
      const id = req.query?.id;
      if (!id) {
        return sendJson(res, 400, { ok: false, error: 'Missing product id.' });
      }
      const body = await readJson(req);
      const result = await updateProduct(String(id), body);
      if (result.notFound) {
        return sendJson(res, 404, { ok: false, error: 'Product not found.' });
      }
      if (result.errors) {
        return sendJson(res, 400, {
          ok: false,
          error: firstError(result.errors),
          errors: result.errors,
        });
      }
      return sendJson(res, 200, { ok: true, product: result.product });
    }

    return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
  } catch (err) {
    return sendJson(res, errorStatus(err), {
      ok: false,
      error: err?.message || 'Could not load products.',
    });
  }
}