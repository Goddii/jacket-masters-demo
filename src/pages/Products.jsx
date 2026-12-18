import { Link } from 'react-router-dom';
import PageShell from '../components/PageShell';
import { useProducts } from '../context/ProductsContext';
import { formatKes, productStockTotal } from '../lib/products';

export default function Products() {
  const { products } = useProducts();

  return (
    <PageShell>
      <section className="px-5 py-10 md:px-10">
        <div className="mx-auto max-w-6xl">
          <div className="mb-10 flex items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-white/60">
                Collection
              </p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                All Products
              </h1>
            </div>
            <span className="text-xs font-medium text-white/60">
              {products.length} styles
            </span>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((j) => {
              const out = productStockTotal(j) <= 0;
              return (
                <Link
                  key={j.id}
                  to={`/product/${j.id}`}
                  className="glass-strong group flex flex-col overflow-hidden rounded-3xl transition hover:-translate-y-1"
                >
                  <div
                    className="relative flex h-64 items-center justify-center"
                    style={{
                      background: `linear-gradient(135deg, ${j.gradient[0]}, ${j.gradient[3]})`,
                    }}
                  >
                    <span className="absolute left-3 top-3 rounded-full bg-white/15 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.2em] backdrop-blur-sm">
                      {out ? 'Out of stock' : j.chip}
                    </span>
                    <img
                      src={j.image}
                      alt={`${j.name} — ${j.color} puffer jacket`}
                      className="h-48 w-full object-contain transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col gap-1 p-4">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/60">
                      {j.color}
                    </p>
                    <h2 className="text-base font-extrabold">{j.name}</h2>
                    <div className="mt-2 flex items-baseline gap-2">
                      <span className="text-lg font-extrabold">
                        {formatKes(j.price)}
                      </span>
                      {j.compareAt ? (
                        <span className="text-xs text-white/50 line-through">
                          {formatKes(j.compareAt)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </PageShell>
  );
}