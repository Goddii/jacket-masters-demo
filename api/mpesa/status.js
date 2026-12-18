import {
  baseUrl,
  getAccessToken,
  getConfig,
  password,
  resultMessage,
  sendJson,
  timestamp,
} from '../_lib/mpesa.js';
import { markOrderFailed, markOrderPaid } from '../_lib/orders.js';

/**
 * GET /api/mpesa/status?checkoutRequestId=...
 * Asks Daraja for the result of an STK push and keeps the order in sync.
 * Returns { ok, status: 'pending' | 'success' | 'failed', resultCode, message }.
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return sendJson(res, 405, { ok: false, error: 'Use GET.' });
  }

  const { cfg, missing } = getConfig();
  if (missing.length) {
    return sendJson(res, 503, {
      ok: false,
      error: `M-Pesa is not configured. Missing: ${missing.join(', ')}`,
    });
  }

  const checkoutRequestId = req.query?.checkoutRequestId;
  if (!checkoutRequestId) {
    return sendJson(res, 400, { ok: false, error: 'Missing checkoutRequestId.' });
  }

  const ts = timestamp();

  try {
    const token = await getAccessToken(cfg);

    const darajaRes = await fetch(`${baseUrl()}/mpesa/stkpushquery/v1/query`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        BusinessShortCode: cfg.shortcode,
        Password: password(cfg.shortcode, cfg.passkey, ts),
        Timestamp: ts,
        CheckoutRequestID: checkoutRequestId,
      }),
    });

    const data = await darajaRes.json().catch(() => ({}));

    if (data.ResultCode !== undefined && data.ResultCode !== null) {
      const code = String(data.ResultCode);
      if (code === '0') {
        try {
          await markOrderPaid(checkoutRequestId, null);
        } catch (err) {
          console.error('[mpesa] could not mark order paid', err);
        }
        return sendJson(res, 200, {
          ok: true,
          status: 'success',
          resultCode: code,
          message: resultMessage(code, data.ResultDesc),
        });
      }
      try {
        await markOrderFailed(checkoutRequestId, code);
      } catch (err) {
        console.error('[mpesa] could not mark order failed', err);
      }
      return sendJson(res, 200, {
        ok: true,
        status: 'failed',
        resultCode: code,
        message: resultMessage(code, data.ResultDesc),
      });
    }

    // Daraja returns this error while the customer has not finished on the phone.
    const errorMessage = data.errorMessage || data.ResponseDescription || '';
    if (
      data.errorCode === '500.001.1001' ||
      /being processed|processed/i.test(errorMessage) ||
      data.ResponseCode === '0'
    ) {
      return sendJson(res, 200, { ok: true, status: 'pending' });
    }

    return sendJson(res, 200, {
      ok: true,
      status: 'failed',
      message: errorMessage || 'The payment did not go through.',
    });
  } catch (err) {
    return sendJson(res, 502, {
      ok: false,
      error: err?.message || 'Could not check the M-Pesa payment.',
    });
  }
}