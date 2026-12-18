import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Smartphone, Truck, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';
import PageShell from '../components/PageShell';

function validKenyanPhone(raw) {
  let s = String(raw || '').replace(/[^\d+]/g, '');
  if (s.startsWith('+')) s = s.slice(1);
  if (s.startsWith('0')) s = '254' + s.slice(1);
  else if (s.startsWith('7') || s.startsWith('1')) s = '254' + s;
  return /^254(7|1)\d{8}$/.test(s);
}

export default function Checkout() {
  const { items, total, count, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [stage, setStage] = useState('idle'); // idle | sending | waiting | failed
  const [message, setMessage] = useState('');

  const pollRef = useRef(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    return () => {
      cancelledRef.current = true;
      if (pollRef.current) clearTimeout(pollRef.current);
    };
  }, []);

  const busy = stage === 'sending' || stage === 'waiting';

  if (items.length === 0 && !busy) {
    return (
      <PageShell>
        <section className="flex min-h-[calc(100dvh-80px)] items-center justify-center px-5">
          <div className="glass-strong rounded-3xl p-12 text-center">
            <p className="text-lg font-light text-white/80">
              Your bag is empty. Add items before checkout.
            </p>
            <Link
              to="/shop"
              className="mt-6 inline-flex rounded-full bg-white px-6 py-3 text-sm font-bold text-[#2a1402]"
            >
              Browse products
            </Link>
          </div>
        </section>
      </PageShell>
    );
  }

  const update = (key, value) => setForm((f) => ({ ...f, [key]: value }));

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Required';
    if (!form.phone.trim()) e.phone = 'Required';
    else if (!validKenyanPhone(form.phone))
      e.phone = 'Enter a valid Safaricom number, e.g. 0712 345 678';
    if (!form.email.trim() || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email))
      e.email = 'Valid email required';
    if (!form.address.trim()) e.address = 'Required';
    if (!form.city.trim()) e.city = 'Required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const stopPolling = () => {
    if (pollRef.current) {
      clearTimeout(pollRef.current);
      pollRef.current = null;
    }
  };

  const startPolling = (checkoutRequestId, orderRef, amount) => {
    let attempts = 0;
    const maxAttempts = 30; // 30 x 3s = 90s

    const tick = async () => {
      if (cancelledRef.current) return;
      attempts += 1;

      try {
        const res = await fetch(
          `/api/mpesa/status?checkoutRequestId=${encodeURIComponent(checkoutRequestId)}`,
        );
        const data = await res.json().catch(() => ({}));

        if (data.status === 'success') {
          clearCart();
          navigate('/order-success', {
            state: {
              orderNumber: orderRef,
              total: amount ?? total,
              count,
              paid: true,
            },
          });
          return;
        }

        if (data.status === 'failed') {
          setStage('failed');
          setMessage(data.message || 'The payment did not go through.');
          return;
        }
      } catch {
        /* network hiccup — keep polling */
      }

      if (attempts >= maxAttempts) {
        setStage('failed');
        setMessage(
          'We did not get a confirmation from M-Pesa. If you were charged, wait a moment and check your messages. You can also try again.',
        );
        return;
      }

      pollRef.current = setTimeout(tick, 3000);
    };

    pollRef.current = setTimeout(tick, 3000);
  };

  const placeOrder = async () => {
    if (busy) return;
    if (!validate()) return;

    cancelledRef.current = false;
    setStage('sending');
    setMessage('');

    try {
      const res = await fetch('/api/mpesa/stkpush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: form.phone,
          customer: {
            fullName: form.fullName,
            email: form.email,
            address: form.address,
            city: form.city,
            notes: form.notes,
          },
          items: items.map((it) => ({
            id: it.id,
            size: it.size,
            quantity: it.quantity,
          })),
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.ok) {
        setStage('failed');
        setMessage(data.error || 'Could not start M-Pesa. Try again.');
        return;
      }

      setStage('waiting');
      setMessage(
        data.customerMessage ||
          'Check your phone and enter your M-Pesa PIN to pay.',
      );
      startPolling(data.checkoutRequestId, data.orderRef, data.amount);
    } catch {
      setStage('failed');
      setMessage('Could not reach the payment service. Check your connection and try again.');
    }
  };

  const cancelWaiting = () => {
    stopPolling();
    setStage('idle');
    setMessage('');
  };

  const inputClass =
    'w-full rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm text-white placeholder-white/40 outline-none transition focus:border-white/50 focus:bg-white/15';

  return (
    <PageShell>
      <section className="px-5 py-10 md:px-10">
        <div className="mx-auto max-w-6xl">
          <h1 className="mb-8 text-3xl font-extrabold tracking-tight sm:text-4xl">
            Checkout
          </h1>

          <div className="grid gap-8 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <div className="glass-strong rounded-3xl p-6 sm:p-8">
                <h2 className="mb-5 text-lg font-extrabold">Delivery details</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-white/60">
                      Full name
                    </label>
                    <input
                      value={form.fullName}
                      onChange={(e) => update('fullName', e.target.value)}
                      placeholder="Jane Doe"
                      className={inputClass}
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-red-300">{errors.fullName}</p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-white/60">
                      M-Pesa phone
                    </label>
                    <input
                      value={form.phone}
                      onChange={(e) => update('phone', e.target.value)}
                      placeholder="0712 345 678"
                      inputMode="tel"
                      className={inputClass}
                    />
                    {errors.phone && (
                      <p className="mt-1 text-xs text-red-300">{errors.phone}</p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-white/60">
                      Email
                    </label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => update('email', e.target.value)}
                      placeholder="you@example.com"
                      className={inputClass}
                    />
                    {errors.email && (
                      <p className="mt-1 text-xs text-red-300">{errors.email}</p>
                    )}
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-white/60">
                      Delivery address
                    </label>
                    <input
                      value={form.address}
                      onChange={(e) => update('address', e.target.value)}
                      placeholder="Street, building, apartment"
                      className={inputClass}
                    />
                    {errors.address && (
                      <p className="mt-1 text-xs text-red-300">{errors.address}</p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-white/60">
                      City / Town
                    </label>
                    <input
                      value={form.city}
                      onChange={(e) => update('city', e.target.value)}
                      placeholder="Nairobi"
                      className={inputClass}
                    />
                    {errors.city && (
                      <p className="mt-1 text-xs text-red-300">{errors.city}</p>
                    )}
                  </div>
                  <div>
                    <label className="mb-1.5 block text-[10px] font-semibold uppercase tracking-[0.24em] text-white/60">
                      Notes (optional)
                    </label>
                    <input
                      value={form.notes}
                      onChange={(e) => update('notes', e.target.value)}
                      placeholder="Gate code, landmark..."
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>

              <div className="glass-strong mt-6 rounded-3xl p-6 sm:p-8">
                <h2 className="mb-5 text-lg font-extrabold">Payment method</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <button
                    type="button"
                    aria-pressed="true"
                    className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white/15 p-4 text-left transition"
                  >
                    <Smartphone className="h-5 w-5" />
                    <div>
                      <p className="text-sm font-bold">M-Pesa</p>
                      <p className="text-xs text-white/60">Pay on your phone</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    disabled
                    aria-disabled="true"
                    className="flex cursor-not-allowed items-center gap-3 rounded-2xl border border-white/15 bg-white/5 p-4 text-left opacity-50"
                  >
                    <CreditCard className="h-5 w-5" />
                    <div>
                      <p className="text-sm font-bold">Card</p>
                      <p className="text-xs text-white/60">Coming soon</p>
                    </div>
                  </button>
                </div>

                <p className="mt-4 text-xs text-white/60">
                  After you place the order, M-Pesa sends a prompt to{' '}
                  {form.phone || 'your phone'}. Enter your M-Pesa PIN on your
                  phone to finish the payment.
                </p>

                {stage === 'waiting' && (
                  <div
                    role="status"
                    className="mt-4 flex items-start gap-3 rounded-2xl border border-white/25 bg-white/10 p-4"
                  >
                    <span className="mt-0.5 h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    <div className="flex-1">
                      <p className="text-sm font-bold">Check your phone</p>
                      <p className="mt-1 text-xs text-white/75">{message}</p>
                      <button
                        type="button"
                        onClick={cancelWaiting}
                        className="mt-3 text-xs font-semibold text-white/70 underline transition hover:text-white"
                      >
                        Stop waiting
                      </button>
                    </div>
                  </div>
                )}

                {stage === 'failed' && message && (
                  <p
                    role="alert"
                    className="mt-4 rounded-2xl border border-red-300/30 bg-red-400/10 p-4 text-xs text-red-200"
                  >
                    {message}
                  </p>
                )}
              </div>
            </div>

            <div className="lg:col-span-1">
              <div className="glass-strong sticky top-6 rounded-3xl p-6">
                <h2 className="mb-4 text-lg font-extrabold">Order summary</h2>
                <ul className="flex flex-col gap-3">
                  {items.map((it) => (
                    <li
                      key={`${it.id}-${it.size}`}
                      className="flex items-center gap-3"
                    >
                      <img
                        src={it.image}
                        alt={it.name}
                        className="h-12 w-12 rounded-lg object-contain"
                      />
                      <div className="flex-1">
                        <p className="text-xs font-bold">{it.name}</p>
                        <p className="text-[10px] text-white/60">
                          Size {it.size} · x{it.quantity}
                        </p>
                      </div>
                      <span className="text-xs font-bold">
                        KSh {(it.priceNum * it.quantity).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 border-t border-white/15 pt-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-white/70">Subtotal</span>
                    <span className="font-bold">KSh {total.toLocaleString()}</span>
                  </div>
                  <div className="mt-1 flex items-center justify-between text-sm">
                    <span className="text-white/70">Delivery</span>
                    <span className="font-bold">Free</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-lg">
                    <span className="font-bold">Total</span>
                    <span className="font-extrabold">
                      KSh {total.toLocaleString()}
                    </span>
                  </div>
                </div>
                <button
                  onClick={placeOrder}
                  disabled={busy}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-white py-3.5 text-sm font-bold text-[#2a1402] transition hover:scale-[1.02] disabled:opacity-60"
                >
                  {stage === 'sending' ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#2a1402]/30 border-t-[#2a1402]" />
                      Starting M-Pesa...
                    </>
                  ) : stage === 'waiting' ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#2a1402]/30 border-t-[#2a1402]" />
                      Waiting for payment...
                    </>
                  ) : (
                    <>
                      Pay with M-Pesa
                      <Check className="h-4 w-4" />
                    </>
                  )}
                </button>
                <p className="mt-3 flex items-center gap-1.5 text-[10px] text-white/50">
                  <Truck className="h-3 w-3" />
                  Free delivery in Nairobi · Ships across Kenya
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PageShell>
  );
}