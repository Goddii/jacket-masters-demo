import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Star, Truck } from 'lucide-react';
import { RiFacebookLine, RiInstagramLine, RiPinterestLine, RiTiktokLine } from 'react-icons/ri';

import Navbar from './Navbar';
import { useProductTimeline } from '../hooks/useProductTimeline';
import { useIsMobile } from '../hooks/useIsMobile';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductsContext';
import { formatKes } from '../lib/products';

const BODY_COPY =
  "It's not just about staying warm. It's about stepping outside and instantly feeling confident, comfortable, and completely yourself. Designed to elevate even the simplest outfit, this jacket wraps you in lightweight warmth.";

const SOCIALS = [
  { Icon: RiInstagramLine, label: 'Instagram' },
  { Icon: RiFacebookLine, label: 'Facebook' },
  { Icon: RiTiktokLine, label: 'TikTok' },
  { Icon: RiPinterestLine, label: 'Pinterest' },
];

/** Duration + easing shared by the jacket cross-fade and the backdrop re-tint, so they land together. */
const COLOR_GRADE = { duration: 0.9, ease: [0.22, 1, 0.36, 1] };

/** Builds the hero's base gradient from its four colour stops (135deg, same stop layout for every jacket so the two animate cleanly between states). */
function heroGradient([a, b, c, d]) {
  return `linear-gradient(135deg, ${a} 0%, ${b} 46%, ${c} 76%, ${d} 100%)`;
}

export default function HeroSection() {
  const isMobile = useIsMobile();
  const { products } = useProducts();
  const total = products.length || 1;
  const {
    index,
    settled,
    aboutToSwap,
    playing,
    goNext,
    goPrev,
  } = useProductTimeline(total);

  const { addItem, count } = useCart();
  const [wishlisted, setWishlisted] = useState(false);
  const [selectedSize, setSelectedSize] = useState(0);
  const [toast, setToast] = useState(null);
  const [toastKey, setToastKey] = useState(0);

  const jacket = products[index % total];
  const settledJacket = products[settled % total];
  const nextJacket = products[(settled + 1) % total];
  const sizeList = settledJacket.sizes || [];
  const activeSize = sizeList[Math.min(selectedSize, Math.max(sizeList.length - 1, 0))];
  const activeStock = Number(settledJacket.stock?.[activeSize] ?? 0);
  const inStock = Boolean(activeSize) && activeStock > 0;

  // Backdrop re-tint: the previously settled jacket's gradient stays static underneath,
  // while the incoming jacket's gradient cross-fades in over it with opacity only
  // (compositor-cheap — no per-frame repaint of interpolated colour stops). Once the
  // fade lands, the incoming layer is promoted to base so the next swap always fades
  // in over the correct settled colour.
  const [baseGradientIndex, setBaseGradientIndex] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => setBaseGradientIndex(index), COLOR_GRADE.duration * 1000);
    return () => clearTimeout(t);
  }, [index]);

  useEffect(() => setSelectedSize(0), [settled]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const addToBag = (product, size) => {
    addItem(product, size);
    setToast(product);
    setToastKey((k) => k + 1);
  };

  // Centered fade + gentle scale — a calm colour-grade shift, no corner swoop.
  const jacketVariants = isMobile
    ? {
        // No animated filter blur on mobile — `filter` is not compositor-accelerated,
        // so the mobile cross-fade relies on opacity + scale alone.
        enter: { y: 18, scale: 0.88, opacity: 0 },
        center: { y: 0, scale: 1, opacity: 1, transition: COLOR_GRADE },
        exit: {
          y: -8,
          scale: 0.96,
          opacity: 0,
          transition: { duration: 0.5, ease: 'easeIn' },
        },
      }
    : {
        enter: { scale: 0.92, opacity: 0, filter: 'blur(8px)' },
        center: { scale: 1, opacity: 1, filter: 'blur(0px)', transition: COLOR_GRADE },
        exit: {
          scale: 0.96,
          opacity: 0,
          filter: 'blur(4px)',
          transition: { duration: 0.55, ease: 'easeIn' },
        },
      };

  return (
    <section
      className="relative flex min-h-dvh flex-col overflow-hidden bg-[#1a120e]"
      aria-label="Featured jacket"
    >
      {/* animated base gradient — re-tints to complement the active jacket. Two static
          layers cross-fade (opacity only) so the backdrop swap never repaints the full
          viewport per-frame. */}
      <div aria-hidden="true" className="absolute inset-0 z-0">
        <div
          className="absolute inset-0"
          style={{
            background: heroGradient(products[baseGradientIndex % total].gradient),
            willChange: 'opacity',
          }}
        />
        <motion.div
          key={index}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={COLOR_GRADE}
          className="absolute inset-0"
          style={{ background: heroGradient(jacket.gradient), willChange: 'opacity' }}
        />
      </div>

      {/* static sheen + depth overlays, sitting above the animated base */}
      <div className="hero-deep pointer-events-none absolute inset-0 z-0" aria-hidden="true" />

      {/* film grain */}
      <div className="noise pointer-events-none absolute inset-0 z-10" aria-hidden="true" />

      {/* soft scrims lifting text contrast off the bright gradient */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <div className="absolute -left-16 top-10 h-[70%] w-[38%] rounded-full bg-[radial-gradient(closest-side,rgb(96_28_0/0.3),transparent_72%)] blur-2xl" />
        <div className="absolute -right-16 top-6 h-[62%] w-[34%] rounded-full bg-[radial-gradient(closest-side,rgb(96_28_0/0.28),transparent_72%)] blur-2xl" />
      </div>

      {/* Navbar */}
      <Navbar
        bagCount={count}
        wishlisted={wishlisted}
        onToggleWishlist={() => setWishlisted((w) => !w)}
      />

      <div className="relative z-10 px-5 pb-8 pt-8 md:px-10 md:pb-10 md:pt-6">
        <div className="grid items-center gap-x-4 gap-y-10 lg:grid-cols-12 lg:gap-y-0">
          {/* ---------- LEFT: copy ---------- */}
          <div className="flex flex-col lg:col-span-4 lg:pr-3 lg:self-stretch">
            <div className="mb-6 flex items-center gap-2.5">
              <button
                onClick={goPrev}
                aria-label="Previous jacket"
                className="glass grid h-11 w-11 place-items-center rounded-full text-white transition hover:bg-white/25 active:scale-90"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                onClick={goNext}
                aria-label="Next jacket"
                className="glass grid h-11 w-11 place-items-center rounded-full text-white transition hover:bg-white/25 active:scale-90"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
              <span className="ml-1 text-[11px] font-semibold tabular-nums tracking-[0.25em] text-white/60">
                {String(index + 1).padStart(2, '0')}{' '}
                <span className="text-white/35">/ {String(total).padStart(2, '0')}</span>
              </span>
            </div>

            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.08, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="text-[42px] font-extrabold leading-[0.98] tracking-[-0.035em] [text-shadow:0_2px_24px_rgb(60_15_0/0.4)] sm:text-5xl lg:text-[52px] xl:text-[60px]"
            >
              Stand out
              <br />
              <span className="text-outline">Without trying</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              className="mt-5 max-w-[400px] text-[14px] font-light leading-relaxed text-white/90 [text-shadow:0_1px_14px_rgb(70_20_0/0.55)] sm:text-[15px]"
            >
              {BODY_COPY}
            </motion.p>

            <motion.button
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => inStock && addToBag(settledJacket, activeSize)}
              disabled={!inStock}
              className="group mt-7 inline-flex w-fit items-center gap-2.5 rounded-full bg-white px-7 py-3.5 text-[14px] font-bold tracking-wide text-[#2a1402] shadow-pill disabled:cursor-not-allowed disabled:opacity-50"
            >
              {inStock ? 'Get the look' : 'Out of stock'}
              <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
            </motion.button>

            {/* Socials */}
            <div className="mt-auto flex items-center gap-2.5 pt-10">
              {SOCIALS.map(({ Icon, label }) => (
                <motion.a
                  key={label}
                  href="#"
                  aria-label={label}
                  whileHover={{ y: -3 }}
                  whileTap={{ scale: 0.9 }}
                  className="glass grid h-11 w-11 place-items-center rounded-full text-white/85 transition-colors hover:bg-white/25 hover:text-white"
                >
                  <Icon className="h-4 w-4" />
                </motion.a>
              ))}
            </div>
          </div>

          {/* ---------- CENTER: jacket stage ---------- */}
          <div className="relative lg:col-span-4">
            <div className="relative h-[320px] sm:h-[400px] lg:h-[460px] xl:h-[500px]">
              <AnimatePresence>
                <motion.div
                  key={jacket.id}
                  variants={jacketVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0"
                  style={{ willChange: 'opacity, transform' }}
                >
                  {/* soft glow behind the jacket (still while paused) */}
                  <div className="absolute inset-0 grid place-items-center">
                    <div
                      className={`${playing ? 'animate-pulse-soft' : 'opacity-70'} h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgb(255,255,255/0.28),transparent_70%)] blur-2xl`}
                    />
                  </div>

                  {/* gentle bloom trail while the jacket fades/scales in */}
                  {!isMobile && (
                    <motion.img
                      src={jacket.image}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      initial={{ scale: 0.9, opacity: 0.35, filter: 'blur(14px)' }}
                      animate={{ scale: 1.08, opacity: 0, filter: 'blur(18px)' }}
                      transition={{ duration: 0.8, ease: [0.2, 0.7, 0.3, 1] }}
                      className="pointer-events-none absolute inset-0 m-auto max-h-full max-w-full select-none object-contain"
                    />
                  )}

                  {/* floating jacket cutout with idle float */}
                  <div className="absolute inset-0 grid place-items-center pb-3">
                    {/* ground shadow stays put while the jacket floats */}
                    <div
                      aria-hidden="true"
                      className="absolute bottom-[7%] left-1/2 h-8 w-3/5 -translate-x-1/2 rounded-[100%] bg-black/45 blur-xl"
                    />
                    <motion.div
                      animate={playing ? { y: isMobile ? [0, -3, 0] : [0, -6, 0] } : { y: 0 }}
                      transition={
                        playing
                          ? { duration: 3.6, repeat: Infinity, ease: 'easeInOut' }
                          : { duration: 0.4, ease: 'easeOut' }
                      }
                      className="relative z-10 flex h-full w-full items-center justify-center"
                    >
                      <img
                        src={jacket.image}
                        alt={`${jacket.name} — ${jacket.color} puffer jacket`}
                        draggable={false}
                        className="max-h-full max-w-full select-none object-contain [filter:drop-shadow(0_24px_30px_rgb(0_0_0/0.45))]"
                      />
                    </motion.div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* "up next" thumbnail, cropped at the card edge */}
              <div className="absolute right-1 top-1 z-20 sm:right-2 lg:top-auto lg:-bottom-8 lg:-right-5">
                <div className="flex flex-col items-center gap-1.5">
                  <motion.div
                    animate={{
                      rotate: aboutToSwap ? -2 : -8,
                      y: aboutToSwap ? -8 : 0,
                      scale: aboutToSwap ? 1.12 : 1,
                    }}
                    transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                    className="glass-strong rounded-2xl p-2 shadow-[0_16px_34px_-12px_rgb(80_25_0/0.6)]"
                  >
                    <div className="grid h-14 w-12 place-items-center rounded-lg bg-gradient-to-b from-white/10 to-white/5 sm:h-16 sm:w-14">
                      <img
                        src={nextJacket.image}
                        alt={`${nextJacket.name} preview`}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>
                  </motion.div>
                  <span className="hidden rounded-full bg-black/25 px-2.5 py-1 text-[10px] font-bold tracking-[0.22em] text-white/85 backdrop-blur-sm sm:block">
                    UP NEXT
                  </span>
                </div>
              </div>
            </div>

            {/* caption under the jacket */}
            <div className="mt-4 flex h-12 items-center justify-center sm:mt-5">
              <AnimatePresence mode="wait">
                <motion.p
                  key={settled}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.3, ease: 'easeOut' }}
                  className="text-center text-[13px] font-light italic tracking-wide text-white/85 [text-shadow:0_1px_10px_rgb(70_20_0/0.45)]"
                >
                  {settledJacket.tagline[0]}
                  <br />
                  {settledJacket.tagline[1]}
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          {/* ---------- RIGHT: price + sizes ---------- */}
          <div className="flex flex-col items-start lg:col-span-4 lg:items-end lg:pl-3">
            <AnimatePresence mode="wait">
              <motion.div
                key={settled}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.32, ease: 'easeOut' }}
                className="flex w-full flex-col items-start lg:items-end"
              >
                <span className="rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.24em] text-white/85 backdrop-blur-sm">
                  {settledJacket.chip}
                </span>

                <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1 lg:justify-end">
                  <span className="text-4xl font-extrabold tracking-tight lg:text-[44px]">
                    {formatKes(settledJacket.price)}
                  </span>
                  {settledJacket.compareAt ? (
                    <span className="text-base font-medium text-white/55 line-through decoration-white/50">
                      {formatKes(settledJacket.compareAt)}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1.5 text-[11px] font-medium text-white/70">
                  {settledJacket.color} · {settledJacket.name}
                </p>

                <div className="mt-2.5 flex items-center gap-1.5 lg:justify-end">
                  <div className="flex items-center gap-0.5 text-white/90" aria-hidden="true">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-white/80">4.9 · 2,300 reviews</span>
                </div>

                <div className="mt-7 w-full">
                  <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.3em] text-white/65">
                    Choose your size
                  </p>
                  <div className="flex gap-2.5 lg:justify-end">
                    {sizeList.map((size, i) => {
                      const out = !(Number(settledJacket.stock?.[size]) > 0);
                      const selected = i === selectedSize;
                      return (
                        <motion.button
                          key={`${settled}-${size}`}
                          whileHover={out ? undefined : { scale: 1.1 }}
                          whileTap={out ? undefined : { scale: 0.9 }}
                          onClick={() => setSelectedSize(i)}
                          disabled={out}
                          title={out ? 'Out of stock' : undefined}
                          aria-pressed={selected}
                          className={`grid h-11 w-11 place-items-center rounded-full text-sm font-bold transition-colors duration-300 ${
                            out
                              ? 'cursor-not-allowed border border-white/15 text-white/30 line-through'
                              : selected
                                ? 'bg-white text-[#2a1402] shadow-[0_10px_24px_-8px_rgb(90_30_0/0.7)]'
                                : 'border border-white/35 text-white/90 hover:bg-white/15'
                          }`}
                        >
                          {size}
                        </motion.button>
                      );
                    })}
                  </div>
                </div>

                <p className="mt-5 flex items-center gap-1.5 text-[11px] text-white/65 lg:justify-end">
                  <Truck className="h-3.5 w-3.5" />
                  Ships across Kenya · Free delivery in Nairobi
                </p>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Footer caption — sits where the video scrubber used to be, pinned to the bottom of the full-bleed hero */}
      <div className="relative z-10 mt-auto border-t border-white/15 bg-black/10 px-5 py-3.5 backdrop-blur-md md:px-8">
        <p className="text-center text-[10px] font-medium uppercase tracking-[0.3em] text-white/25">
          Puffer jackets · Nairobi, Kenya · Made to be seen
        </p>
      </div>

      {/* "Added to bag" toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toastKey}
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="absolute bottom-20 left-0 right-0 z-30 mx-auto w-fit"
          >
            <div
              role="status"
              className="glass-strong flex items-center gap-2.5 rounded-full py-2 pl-2 pr-4 text-xs font-medium text-white shadow-[0_18px_40px_-12px_rgb(0_0_0/0.5)]"
            >
              <span className="grid h-6 w-6 place-items-center rounded-full bg-white text-[#d94300]">
                <Check className="h-3.5 w-3.5" />
              </span>
              Added to bag — {toast.name}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
