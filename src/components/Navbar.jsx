import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Heart, Menu, ShoppingCart, X } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const TABS = [
  { label: 'Puffer Jacket', to: '/' },
  { label: 'All Products', to: '/shop' },
  { label: 'About Us', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

function LogoMark({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <circle cx="8.5" cy="8.5" r="5" />
      <circle cx="16.5" cy="11" r="5" />
      <circle cx="9.5" cy="17.5" r="5" />
    </svg>
  );
}

export default function Navbar({ bagCount, wishlisted, onToggleWishlist }) {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const activeIndex = TABS.findIndex((t) => t.to === location.pathname);
  const active = activeIndex >= 0 ? activeIndex : 0;

  return (
    <header className="relative z-30 px-5 pt-5 md:px-10 md:pt-7">
      <div className="flex items-center justify-between gap-3">
        {/* Logo */}
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="Jacket Masters home">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-[#d94300] shadow-[0_8px_20px_-6px_rgb(90_30_0/0.6)]">
            <LogoMark className="h-5 w-5" />
          </span>
          <span className="hidden text-[12px] font-extrabold tracking-[0.32em] text-white sm:block">
            JACKET&nbsp;MASTERS
          </span>
        </Link>

        {/* Pill nav (desktop) */}
        <nav
          className="hidden items-center gap-1 rounded-full border border-white/20 bg-white/10 p-1.5 backdrop-blur-md lg:flex"
          aria-label="Primary"
        >
          {TABS.map((tab, i) => (
            <Link
              key={tab.label}
              to={tab.to}
              className={`relative rounded-full px-4 py-2 text-[10.5px] font-bold tracking-[0.16em] transition-colors duration-300 ${
                i === active ? 'text-[#2a1402]' : 'text-white/80 hover:text-white'
              }`}
            >
              {i === active && (
                <motion.span
                  layoutId="nav-pill"
                  className="absolute inset-0 rounded-full bg-white shadow-sm"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                />
              )}
              <span className="relative z-10">{tab.label.toUpperCase()}</span>
            </Link>
          ))}
        </nav>

        {/* Right icons */}
        <div className="flex shrink-0 items-center gap-2">
          <Link
            to="/cart"
            aria-label="Shopping bag"
            className="glass relative grid h-11 w-11 place-items-center rounded-full text-white transition-colors duration-300 hover:bg-white/25"
          >
            <ShoppingCart className="h-[17px] w-[17px]" />
            <AnimatePresence>
              {bagCount > 0 && (
                <motion.span
                  key={bagCount}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 22 }}
                  className="absolute -right-0.5 -top-0.5 grid h-4.5 w-4.5 place-items-center rounded-full bg-white text-[10px] font-extrabold text-[#d94300] shadow"
                >
                  {bagCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={onToggleWishlist}
            aria-label="Add to wishlist"
            aria-pressed={wishlisted}
            className="glass grid h-11 w-11 place-items-center rounded-full text-white transition-colors duration-300 hover:bg-white/25"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={wishlisted ? 'on' : 'off'}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.18 }}
              >
                <Heart className={`h-[17px] w-[17px] ${wishlisted ? 'fill-red-400 text-red-400' : ''}`} />
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="glass grid h-11 w-11 place-items-center rounded-full text-white transition-colors duration-300 hover:bg-white/25 lg:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -10, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="mt-3 flex flex-col gap-1 rounded-2xl border border-white/20 bg-black/20 p-2 backdrop-blur-xl lg:hidden"
            aria-label="Mobile"
          >
            {TABS.map((tab, i) => (
              <Link
                key={tab.label}
                to={tab.to}
                onClick={() => setMenuOpen(false)}
                className={`rounded-xl px-4 py-3 text-left text-xs font-bold tracking-[0.16em] transition-colors ${
                  i === active ? 'bg-white/20 text-white' : 'text-white/75'
                }`}
              >
                {tab.label.toUpperCase()}
              </Link>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
