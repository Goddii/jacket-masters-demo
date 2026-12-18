import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { staticProducts } from '../lib/products';

const ProductsContext = createContext(null);

export function ProductsProvider({ children }) {
  const [products, setProducts] = useState(() => staticProducts());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      const data = await res.json().catch(() => ({}));
      if (
        res.ok &&
        data.ok &&
        Array.isArray(data.products) &&
        data.products.length > 0
      ) {
        setProducts(data.products);
        setError('');
      } else if (!res.ok || !data.ok) {
        setError(data.error || '');
      }
    } catch {
      setError('Could not load products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  return (
    <ProductsContext.Provider value={{ products, loading, error, refresh }}>
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const ctx = useContext(ProductsContext);
  if (!ctx) throw new Error('useProducts must be used within ProductsProvider');
  return ctx;
}