import { Link } from 'react-router-dom';
import { Trash2, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import PageShell from '../components/PageShell';

export default function Cart() {
  const { items, removeItem, updateQty, total, count, clearCart } = useCart();

  return (
    <PageShell>
      <section className="px-5 py-10 md:px-10">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 flex items-center justify-between">
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Your Bag
            </h1>
            <Link
              to="/"
              className="glass rounded-full px-4 py-2 text-xs font-bold tracking-[0.16em] transition hover:bg-white/25"
            >
              CONTINUE SHOPPING
            </Link>
          </div>

          {items.length === 0 ? (
            <div className="glass-strong flex flex-col items-center gap-4 rounded-3xl p-12 text-center">
              <ShoppingBag className="h-10 w-10 text-white/60" />
              <p className="text-lg font-light text-white/80">
                Your bag is empty.
              </p>
              <Link
                to="/"
                className="mt-2 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-[#2a1402]"
              >
                Get the look
              </Link>
            </div>
          ) : (
            <>
              <ul className="flex flex-col gap-4">
                {items.map((it) => (
                  <li
                    key={`${it.id}-${it.size}`}
                    className="glass-strong flex items-center gap-4 rounded-2xl p-4"
                  >
                    <img
                      src={it.image}
                      alt={it.name}
                      className="h-20 w-20 rounded-xl object-contain"
                    />
                    <div className="flex-1">
                      <p className="text-sm font-bold">{it.name}</p>
                      <p className="text-xs text-white/60">
                        {it.color} · Size {it.size}
                      </p>
                      <p className="mt-1 text-sm font-extrabold">{it.price}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQty(it.id, it.size, it.quantity - 1)}
                        aria-label="Decrease quantity"
                        className="glass grid h-8 w-8 place-items-center rounded-full"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-6 text-center text-sm font-bold">
                        {it.quantity}
                      </span>
                      <button
                        onClick={() => updateQty(it.id, it.size, it.quantity + 1)}
                        aria-label="Increase quantity"
                        className="glass grid h-8 w-8 place-items-center rounded-full"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(it.id, it.size)}
                      aria-label="Remove item"
                      className="glass grid h-9 w-9 place-items-center rounded-full text-white/70 transition hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>

              <div className="glass-strong mt-8 rounded-2xl p-6">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-white/70">Items</span>
                  <span className="font-bold">{count}</span>
                </div>
                <div className="mt-2 flex items-center justify-between text-lg">
                  <span className="font-bold">Total</span>
                  <span className="font-extrabold">
                    KSh {total.toLocaleString()}
                  </span>
                </div>
                <Link
                  to="/checkout"
                  className="mt-5 block w-full rounded-full bg-white py-3.5 text-center text-sm font-bold text-[#2a1402] transition hover:scale-[1.02]"
                >
                  Checkout
                </Link>
                <button
                  onClick={clearCart}
                  className="mt-3 w-full text-xs font-semibold text-white/50 transition hover:text-white/80"
                >
                  Clear bag
                </button>
              </div>
            </>
          )}
        </div>
      </section>
    </PageShell>
  );
}