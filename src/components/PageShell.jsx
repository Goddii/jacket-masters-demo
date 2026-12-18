import { useState } from 'react';
import Navbar from './Navbar';
import { useCart } from '../context/CartContext';

export default function PageShell({ children, gradient }) {
  const { count } = useCart();
  const [wishlisted, setWishlisted] = useState(false);

  const bg =
    gradient ||
    'linear-gradient(135deg, #3a3841 0%, #2b2a31 46%, #1e1d23 76%, #0d0c10 100%)';

  return (
    <div className="relative min-h-dvh bg-[#1a120e] text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0"
        style={{ background: bg }}
      />
      <div className="hero-deep pointer-events-none absolute inset-0 z-0" aria-hidden="true" />
      <div className="noise pointer-events-none absolute inset-0 z-10" aria-hidden="true" />
      <Navbar
        bagCount={count}
        wishlisted={wishlisted}
        onToggleWishlist={() => setWishlisted((w) => !w)}
      />
      <main className="relative z-20">{children}</main>
    </div>
  );
}