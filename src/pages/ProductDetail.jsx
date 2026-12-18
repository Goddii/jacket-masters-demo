import { useEffect, useState } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { ArrowLeft, Star, Truck, Check } from 'lucide-react';
import { useProducts } from '../context/ProductsContext';
import { useCart } from '../context/CartContext';
import { formatKes } from '../lib/products';
import PageShell from '../components/PageShell';

export default function ProductDetail() {
  const { id } = useParams();
  const { products, loading } = useProducts();
  const jacket = products.find((j) => j.id === id);
  const { addItem } = useCart();

  const [selectedSize, setSelectedSize] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [toast, setToast] = useState(null);
  const [toastKey, setToastKey] = useState(0);

  useEffect(() => {
    setSelectedSize(0);
    setQuantity(1);
  }, [id]);

  if (!jacket) {
    if (loading) {
      return (
        <PageShell>
          <section className="flex min-h-[calc(100dvh-80px)] items-center justify-center px-5">
            <p className="text-sm text-white/70">Loading product...</p>
          </section>
        </PageShell>
      );
    }
    return <Navigate to="/shop" replace />;
  }

  const sizeValue = jacket.sizes[selectedSize] || jacket.sizes[0];
  const available = Number(jacket.stock?.[sizeValue] ?? 0);
  const maxQty = Math.max(1, Math.min(available || 1, 10));

  const addToBag = () => {
    if (available < 1) return;
    const qty = Math.min(quantity, available);
    for (let i = 0; i < qty; i++) {
      addItem(jacket, sizeValue);
    }
    setToast(jacket);
    setToastKey((k) => k + 1);
    setTimeout(() => setToast(null), 2200);
  };

  const related = products.filter((j) => j.id !== jacket.id).slice(0, 3);

  return (
    <PageShell gradient={`linear-gradient(135deg, ${jacket.gradient[0]}, ${jacket.gradient[2]}, ${jacket.gradient[3]})`}>
      <section className="px-5 py-10 md:px-10">
        <div className="mx-auto max-w-6xl">
          <Link
            to="/shop"
            className="glass mb-6 inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold tracking-[0.16em] transition hover:bg-white/25"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            BACK TO SHOP
          </Link>

          <div className="grid gap-10 lg:grid-cols-2">
            <div
              className="glass-strong flex items-center justify-center rounded-3xl p-8"
              style={{
                background: `linear-gradient(135deg, ${jacket.gradient[0]}, ${jacket.gradient[3]})`,
              }}
            >
              <img
                src={jacket.image}
                alt={`${jacket.name} — ${jacket.color} puffer jacket`}
                className="max-h-[420px] w-full object-contain drop-shadow-2xl"
              />
            </div>

            <div className="flex flex-col">
              <span className="w-fit rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] backdrop-blur-sm">
                {jacket.chip}
              </span>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
                {jacket.name}
              </h1>
              <p className="mt-1 text-sm font-medium text-white/70">
                {jacket.color}
              </p>

              <div className="mt-4 flex items-center gap-2">
                <div className="flex items-center gap-0.5 text-white/90" aria-hidden="true">
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <span className="text-xs font-medium text-white/70">
                  4.9 · 2,300 reviews
                </span>
              </div>

              <div className="mt-6 flex items-baseline gap-3">
                <span className="text-4xl font-extrabold">
                  {formatKes(jacket.price)}
                </span>
                {jacket.compareAt ? (
                  <span className="text-lg text-white/50 line-through">
                    {formatKes(jacket.compareAt)}
                  </span>
                ) : null}
              </div>

              <p className="mt-6 text-sm font-light leading-relaxed text-white/85">
                {jacket.tagline?.[0]} {jacket.tagline?.[1]}
              </p>
              <p className="mt-3 text-sm font-light leading-relaxed text-white/75">
                {jacket.description ||
                  'Lightweight warmth with a clean, modern silhouette. Designed to elevate even the simplest outfit. Ships across Kenya with free delivery in Nairobi.'}
              </p>

              <div className="mt-8">
                <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/65">
                  Choose your size
                </p>
                <div className="flex gap-2.5">
                  {jacket.sizes.map((size, i) => {
                    const out = !(Number(jacket.stock?.[size]) > 0);
                    const selected = i === selectedSize;
                    return (
                      <button
                        key={size}
                        onClick={() => setSelectedSize(i)}
                        disabled={out}
                        aria-pressed={selected}
                        title={out ? 'Out of stock' : undefined}
                        className={`grid h-11 w-11 place-items-center rounded-full text-sm font-bold transition-colors duration-300 ${
                          out
                            ? 'cursor-not-allowed border border-white/15 text-white/30 line-through'
                            : selected
                              ? 'bg-white text-[#2a1402] shadow-[0_10px_24px_-8px_rgb(90_30_0/0.7)]'
                              : 'border border-white/35 text-white/90 hover:bg-white/15'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2 text-[11px] text-white/60">
                  {available > 0
                    ? `${available} in stock for size ${sizeValue}`
                    : 'This size is out of stock'}
                </p>
              </div>

              <div className="mt-6 flex items-center gap-4">
                <div className="glass flex items-center gap-2 rounded-full px-2 py-1">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="grid h-8 w-8 place-items-center rounded-full"
                  >
                    -
                  </button>
                  <span className="w-6 text-center text-sm font-bold">
                    {Math.min(quantity, maxQty)}
                  </span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
                    disabled={available < 1 || quantity >= maxQty}
                    aria-label="Increase quantity"
                    className="grid h-8 w-8 place-items-center rounded-full disabled:opacity-40"
                  >
                    +
                  </button>
                </div>
                <button
                  onClick={addToBag}
                  disabled={available < 1}
                  className="group inline-flex flex-1 items-center justify-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-sm font-bold tracking-wide text-[#2a1402] shadow-pill transition hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {available > 0 ? 'Add to bag' : 'Out of stock'}
                  <Check className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-5 flex items-center gap-1.5 text-[11px] text-white/65">
                <Truck className="h-3.5 w-3.5" />
                Ships across Kenya · Free delivery in Nairobi
              </p>
            </div>
          </div>

          {related.length > 0 && (
            <div className="mt-16">
              <h2 className="mb-6 text-xl font-extrabold tracking-tight">
                You may also like
              </h2>
              <div className="grid gap-6 sm:grid-cols-3">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    to={`/product/${r.id}`}
                    className="glass-strong group flex flex-col overflow-hidden rounded-3xl transition hover:-translate-y-1"
                  >
                    <div
                      className="relative flex h-48 items-center justify-center"
                      style={{
                        background: `linear-gradient(135deg, ${r.gradient[0]}, ${r.gradient[3]})`,
                      }}
                    >
                      <img
                        src={r.image}
                        alt={r.name}
                        className="h-40 w-full object-contain transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-4">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/60">
                        {r.color}
                      </p>
                      <h3 className="text-sm font-extrabold">{r.name}</h3>
                      <p className="mt-1 text-sm font-extrabold">
                        {formatKes(r.price)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {toast && (
        <div className="fixed bottom-20 left-0 right-0 z-30 mx-auto w-fit">
          <div
            role="status"
            className="glass-strong flex items-center gap-2.5 rounded-full py-2 pl-2 pr-4 text-xs font-medium text-white shadow-[0_18px_40px_-12px_rgb(0_0_0/0.5)]"
          >
            <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-[#d94300]">
              <Check className="h-3.5 w-3.5" />
            </span>
            Added to bag — {toast.name}
          </div>
        </div>
      )}
    </PageShell>
  );
}