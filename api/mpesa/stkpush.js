import {
  baseUrl,
  getAccessToken,
  getConfig,
  normalizePhone,
  password,
  readJson,
  sendJson,
  timestamp,
} from '../_lib/mpesa.js';
import { listProducts } from '../_lib/products.js';
import {
  createPendingOrder,
  markOrderStkFailed,
  setOrderCheckout,
} from '../_lib/orders.js';

/**
 * POST /api/mpesa/stkpush
 * Body: {
 *   phone,
 *   customer: { fullName, email, address, city, notes },
 *   items: [{ id, size, quantity }]
 * }
 *
 * The server recalculates the amount from the product prices in the database
 * and saves a pending order. Stock is reduced when the payment succeeds.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { ok: false, error: 'Use POST.' });
  }

  const { cfg, missing } = getConfig();
  if (missing.length) {
    return sendJson(res, 503, {
      ok: false,
      error: `M-Pesa is not configured. Missing: ${missing.join(', ')}`,
    });
  }

  const body = await readJson(req);
  const phone = normalizePhone(body.phone);
  if (!phone) {
    return sendJson(res, 400, {
      ok: false,
      error: 'Enter a valid Safaricom number, for example 0712 345 678.',
    });
  }

  const rawItems = Array.isArray(body.items) ? body.items : [];
  if (!rawItems.length) {
    return sendJson(res, 400, { ok: false, error: 'Your bag is empty.' });
  }

  let catalog;
  try {
    catalog = await listProducts({ activeOnly: true });
  } catch {
    return sendJson(res, 503, {
      ok: false,
      error: 'Could not load products right now. Try again.',
    });
  }

  let amount = 0;
  const orderItems = [];

  for (const item of rawItems) {
    const product = catalog.find((p) => p.id === item.id);
    const size = String(item.size ?? '');
    const qty = Number(item.quantity);

    if (!product || !product.sizes.includes(size)) {
      return sendJson(res, 400, { ok: false, error: 'An item in your bag is not valid.' });
    }
    if (!Number.isInteger(qty) || qty < 1 || qty > 10) {
      return sendJson(res, 400, { ok: false, error: 'Item quantity is not valid.' });
    }

    const available = Number(product.stock?.[size] ?? 0);
    if (available < qty) {
      return sendJson(res, 400, {
        ok: false,
        error:
          available > 0
            ? `Only ${available} left for ${product.name} (size ${size}).`
            : `${product.name} (size ${size}) is out of stock.`,
      });
    }

    amount += product.price * qty;
    orderItems.push({
      id: product.id,
      name: product.name,
      size,
      quantity: qty,
      price: product.price,
      image: product.image,
    });
  }

  if (amount < 1) {
    return sendJson(res, 400, { ok: false, error: 'Order total is not valid.' });
  }

  const orderRef = `JM-${Date.now().toString(36).toUpperCase().slice(-6)}`;
  const rawCustomer = body.customer && typeof body.customer === 'object' ? body.customer : {};
  const customer = {
    fullName: String(rawCustomer.fullName || '').trim(),
    phone,
    email: String(rawCustomer.email || '').trim(),
    address: String(rawCustomer.address || '').trim(),
    city: String(rawCustomer.city || '').trim(),
    notes: String(rawCustomer.notes || '').trim(),
  };

  // Save the pending order first. If the database is not set up, the payment
  // still works, but the seller will not see the order.
  try {
    await createPendingOrder({ orderRef, customer, items: orderItems, total: amount });
  } catch (err) {
    console.error('[mpesa] could not save pending order', err);
  }

  const ts = timestamp();

  try {
    const token = await getAccessToken(cfg);

    const payload = {
      BusinessShortCode: cfg.shortcode,
      Password: password(cfg.shortcode, cfg.passkey, ts),
      Timestamp: ts,
      TransactionType: cfg.transactionType,
      Amount: amount,
      PartyA: phone,
      PartyB: cfg.shortcode,
      PhoneNumber: phone,
      CallBackURL: cfg.callbackUrl,
      AccountReference: orderRef,
      TransactionDesc: 'Order payment',
    };

    const darajaRes = await fetch(`${baseUrl()}/mpesa/stkpush/v1/processrequest`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const data = await darajaRes.json().catch(() => ({}));

    if (!darajaRes.ok || data.ResponseCode !== '0') {
      try {
        await markOrderStkFailed(orderRef);
      } catch (err) {
        console.error('[mpesa] could not mark order failed', err);
      }
      return sendJson(res, 502, {
        ok: false,
        error:
          data.errorMessage ||
          data.ResponseDescription ||
          data.CustomerMessage ||
          'M-Pesa could not start the payment. Try again.',
      });
    }

    try {
      await setOrderCheckout(orderRef, data.CheckoutRequestID, data.MerchantRequestID);
    } catch (err) {
      console.error('[mpesa] could not link checkout id to order', err);
    }

    return sendJson(res, 200, {
      ok: true,
      orderRef,
      amount,
      checkoutRequestId: data.CheckoutRequestID,
      merchantRequestId: data.MerchantRequestID,
      customerMessage: data.CustomerMessage || 'Check your phone and enter your M-Pesa PIN.',
    });
  } catch (err) {
    try {
      await markOrderStkFailed(orderRef);
    } catch {
      /* ignore */
    }
    return sendJson(res, 502, {
      ok: false,
      error: err?.message || 'Could not reach M-Pesa. Try again.',
    });
  }
}