import { jackets } from '../data/jackets';

export function formatKes(value) {
  const n = Number(value) || 0;
  return `KSh ${n.toLocaleString()}`;
}

export function productStockTotal(product) {
  if (!product?.stock) return 0;
  return Object.values(product.stock).reduce(
    (sum, qty) => sum + (Number(qty) || 0),
    0,
  );
}

/**
 * Demo products used before the database is connected, and while the API
 * request is still loading. Shape matches the /api/products response.
 */
export function staticProducts() {
  return jackets.map((j) => {
    const sizes = j.sizes.map(String);
    return {
      id: j.id,
      name: j.name,
      color: j.color || '',
      image: j.image || '',
      price: Number(String(j.price).replace(/[^0-9]/g, '')) || 0,
      compareAt: Number(String(j.compareAt || '').replace(/[^0-9]/g, '')) || null,
      sizes,
      stock: Object.fromEntries(sizes.map((s) => [s, 5])),
      tagline: j.tagline || [],
      chip: j.chip || '',
      gradient: j.gradient || ['#3a3841', '#2b2a31', '#1e1d23', '#0d0c10'],
      description:
        'Lightweight warmth with a clean, modern silhouette. Designed to elevate even the simplest outfit. Ships across Kenya with free delivery in Nairobi.',
    };
  });
}