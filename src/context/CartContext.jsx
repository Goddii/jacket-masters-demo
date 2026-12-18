import { createContext, useContext, useEffect, useState } from 'react';
import { formatKes } from '../lib/products';

const STORAGE_KEY = 'jm_cart';

function parsePrice(str) {
  return Number(String(str).replace(/[^0-9]/g, '')) || 0;
}

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items]);

  const addItem = (product, size) => {
    setItems((prev) => {
      const priceNum =
        typeof product.price === 'number'
          ? product.price
          : parsePrice(product.price);
      const idx = prev.findIndex(
        (it) => it.id === product.id && it.size === size,
      );
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          price: formatKes(priceNum),
          priceNum,
          quantity: next[idx].quantity + 1,
        };
        return next;
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          color: product.color,
          price: formatKes(priceNum),
          priceNum,
          image: product.image,
          size,
          quantity: 1,
        },
      ];
    });
  };

  const removeItem = (id, size) => {
    setItems((prev) => prev.filter((it) => !(it.id === id && it.size === size)));
  };

  const updateQty = (id, size, qty) => {
    setItems((prev) =>
      prev.map((it) =>
        it.id === id && it.size === size
          ? { ...it, quantity: Math.max(1, qty) }
          : it,
      ),
    );
  };

  const clearCart = () => setItems([]);

  const count = items.reduce((n, it) => n + it.quantity, 0);
  const total = items.reduce((n, it) => n + it.priceNum * it.quantity, 0);

  return (
    <CartContext.Provider
      value={{ items, addItem, removeItem, updateQty, clearCart, count, total }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}