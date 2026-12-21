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

const EASE = [0.22, 1, 0.36, 1];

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
    <header className="relative z-30 px-4 pt-4 md:px-10 md:pt-6">
      {/* One glass rail holds the whole menu: brand, links, actions. */}
      <div className="glass-nav flex h-14 items-center gap-2 rounded-full pl-2 pr-1.5 md:h-16 md:pl-2.5 md:pr-2">
        {/* Brand */}
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2.5 rounded-full pr-2"
          aria-label="Jacket Masters home"
        >
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#d94300] shadow-[inset_0_-2px_5px_rgb(170_55_0/0.28),0_6px_14px_-6px_rgb(0_0_0/0.55)] transition-transform duration-300 group-hover:scale-[1.04] group-active:scale-95">
            <LogoMark className="h-[18px] w-[18px]" />
          </span>
          <span className="hidden text-[13px] font-semibold tracking-[-0.005em] text-white sm:block">
            Jacket Masters
          </span>
        </Link>

        {/* Desktop links: no nested glass pill. The active link sits on a soft inner chip. */}
        <nav className="mx-auto hidden h-full items-center gap-0.5 lg:flex" aria-label="Primary">
          {TABS.map((tab, i) => (
            <Link
              key={tab.label}
              to={tab.to}
              aria-current={i === active ? 'page' : undefined}
              className={`relative flex h-10 items-center rounded-full px-4 text-[13.5px] font-medium tracking-[-0.01em] transition-colors duration-200 ${
                i === active ? 'text-white' : 'text-white/65 hover:text-white'
              }`}
            >
              {i === active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-full bg-white/[0.14] shadow-[inset_0_1px_0_rgb(255_255_255/0.3),inset_0_0_0_1px_rgb(255_255_255/0.1)]"
                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                />
              )}
              <span className="relative z-10">{tab.label}</span>
            </Link>
          ))}
        </nav>

        {/* Actions: bare icon targets, no glass bubbles. */}
        <div className="ml-auto flex shrink-0 items-center gap-0.5 lg:ml-0">
          <Link
            to="/cart"
            aria-label="Shopping bag"
            className="relative grid h-10 w-10 place-items-center rounded-full text-white/80 transition duration-200 hover:bg-white/10 hover:text-white active:scale-90"
          >
            <ShoppingCart className="h-[18px] w-[18px]" strokeWidth={1.8} />
            <AnimatePresence>
              {bagCount > 0 && (
                <motion.span
                  key={bagCount}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 24 }}
                  className="absolute right-0.5 top-0.5 grid h-[17px] min-w-[17px] place-items-center rounded-full bg-white px-1 text-[10px] font-bold tabular-nums leading-none text-[#c23a00] shadow-sm"
                >
                  {bagCount}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>

          <motion.button
            whileTap={{ scale: 0.88 }}
            onClick={onToggleWishlist}
            aria-label="Add to wishlist"
            aria-pressed={wishlisted}
            className="grid h-10 w-10 place-items-center rounded-full text-white/80 transition-colors duration-200 hover:bg-white/10 hover:text-white"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={wishlisted ? 'on' : 'off'}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.6, opacity: 0 }}
                transition={{ duration: 0.16, ease: EASE }}
              >
                <Heart
                  strokeWidth={1.8}
                  className={`h-[18px] w-[18px] ${wishlisted ? 'fill-[#ff8a5c] text-[#ff8a5c]' : ''}`}
                />
              </motion.span>
            </AnimatePresence>
          </motion.button>

          <button
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            className="grid h-10 w-10 place-items-center rounded-full text-white/80 transition duration-200 hover:bg-white/10 hover:text-white active:scale-90 lg:hidden"
          >
            {menuOpen ? (
              <X className="h-[19px] w-[19px]" strokeWidth={1.8} />
            ) : (
              <Menu className="h-[19px] w-[19px]" strokeWidth={1.8} />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu: same glass material as the rail, dropped below it. */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.24, ease: EASE }}
            className="glass-nav mt-2 origin-top rounded-[26px] p-1.5 lg:hidden"
            aria-label="Mobile"
          >
            {TABS.map((tab, i) => (
              <Link
                key={tab.label}
                to={tab.to}
                onClick={() => setMenuOpen(false)}
                aria-current={i === active ? 'page' : undefined}
                className={`flex items-center justify-between rounded-[20px] px-4 py-3.5 text-[15px] font-medium tracking-[-0.01em] transition-colors duration-200 ${
                  i === active ? 'bg-white/[0.12] text-white' : 'text-white/70 active:bg-white/[0.08]'
                }`}
              >
                {tab.label}
                {i === active && <span className="h-1.5 w-1.5 rounded-full bg-[#ff9a5c]" />}
              </Link>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
