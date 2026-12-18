import { Link, useLocation } from 'react-router-dom';
import { Check, Truck } from 'lucide-react';
import PageShell from '../components/PageShell';

export default function OrderSuccess() {
  const location = useLocation();
  const state = location.state || {};
  const orderNumber = state.orderNumber || 'JM-XXXX';
  const total = state.total || 0;
  const count = state.count || 0;
  const paid = Boolean(state.paid);

  return (
    <PageShell>
      <section className="flex min-h-[calc(100dvh-80px)] items-center justify-center px-5 py-10">
        <div className="glass-strong w-full max-w-lg rounded-3xl p-10 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-white text-[#d94300]">
            <Check className="h-8 w-8" />
          </span>
          <h1 className="mt-6 text-3xl font-extrabold tracking-tight sm:text-4xl">
            {paid ? 'Payment received' : 'Order placed'}
          </h1>
          <p className="mt-3 text-sm font-light text-white/80">
            {paid
              ? 'Your M-Pesa payment went through. We will contact you shortly to confirm delivery.'
              : 'Thank you for your order. We will contact you shortly to confirm delivery.'}
          </p>
          <div className="mt-6 rounded-2xl bg-white/5 p-4 text-left">
            <div className="flex items-center justify-between text-sm">
              <span className="text-white/60">Order number</span>
              <span className="font-bold">{orderNumber}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-white/60">Items</span>
              <span className="font-bold">{count}</span>
            </div>
            <div className="mt-2 flex items-center justify-between text-sm">
              <span className="text-white/60">Total</span>
              <span className="font-extrabold">
                KSh {Number(total).toLocaleString()}
              </span>
            </div>
          </div>
          <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-white/60">
            <Truck className="h-3.5 w-3.5" />
            Ships across Kenya · Free delivery in Nairobi
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              to="/shop"
              className="rounded-full bg-white px-6 py-3 text-sm font-bold text-[#2a1402]"
            >
              Continue shopping
            </Link>
            <Link
              to="/"
              className="glass rounded-full px-6 py-3 text-sm font-bold"
            >
              Back home
            </Link>
          </div>
        </div>
      </section>
    </PageShell>
  );
}