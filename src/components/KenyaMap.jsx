import { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { KENYA_PATH, LAKE_TURKANA_PATH, LAKE_VICTORIA_PATH } from './kenya-geo';

/**
 * Glass delivery map of Kenya. The land outline and lakes come from real
 * geo data (see kenya-geo.js); town and hub dots are projected into the same
 * 600 x 700 viewBox so the HTML pins sit exactly on their real locations.
 */
const W = 600;
const H = 700;

const HQ = { x: 232.2, y: 452.5 };

// label: where the town name sits relative to its dot
const CITIES = [
  {
    id: 'nairobi',
    name: 'Nairobi',
    x: 232.2,
    y: 452.5,
    label: 'left',
    hq: true,
    eta: 'Same day',
    fee: 'Free',
    note: 'Head office and pickup point on Banda Street, Nairobi CBD. Order before 2pm and a rider leaves the same afternoon.',
    stat: '2,400+ jackets delivered',
  },
  {
    id: 'nakuru',
    name: 'Nakuru',
    x: 186.5,
    y: 391.7,
    label: 'left',
    eta: '1–2 days',
    fee: 'KSh 300',
    note: 'Daily courier run along the Nakuru highway. Most orders land the next morning.',
    stat: '510+ jackets delivered',
  },
  {
    id: 'eldoret',
    name: 'Eldoret',
    x: 136.7,
    y: 341.4,
    label: 'right',
    eta: '2–3 days',
    fee: 'KSh 350',
    note: 'Courier to Eldoret town and the university area. We call to confirm before dispatch.',
    stat: '290+ jackets delivered',
  },
  {
    id: 'kisumu',
    name: 'Kisumu',
    x: 105.5,
    y: 378.7,
    label: 'left',
    eta: '2–3 days',
    fee: 'KSh 350',
    note: 'Delivered by courier to Kisumu CBD, Milimani and the lakeside.',
    stat: '380+ jackets delivered',
  },
  {
    id: 'nyeri',
    name: 'Nyeri',
    x: 240.1,
    y: 398.9,
    label: 'top',
    eta: '1–2 days',
    fee: 'KSh 300',
    note: 'For Nyeri, Nanyuki and the central highlands. Cold mornings sorted.',
    stat: '230+ jackets delivered',
  },
  {
    id: 'mombasa',
    name: 'Mombasa',
    x: 407.2,
    y: 621.7,
    label: 'right',
    eta: '1–2 days',
    fee: 'KSh 350',
    note: 'Sent by overnight courier to Mombasa Island, Nyali and Bamburi.',
    stat: '640+ jackets delivered',
  },
  {
    id: 'garissa',
    name: 'Garissa',
    x: 405.5,
    y: 401,
    label: 'right',
    eta: '2–3 days',
    fee: 'KSh 400',
    note: 'Courier to Garissa town. Every order is confirmed by phone first.',
    stat: '120+ jackets delivered',
  },
];

// Small town reference labels. Not clickable; they give the map its geography.
const TOWNS = [
  { name: 'Lokichoggio', x: 80.1, y: 114.8, label: 'right' },
  { name: 'Lodwar', x: 156.8, y: 181.2, label: 'right' },
  { name: 'Kitale', x: 120.1, y: 310.5, label: 'right' },
  { name: 'Kakamega', x: 104.9, y: 355.7, label: 'left' },
  { name: 'Marsabit', x: 303.6, y: 229.6, label: 'right' },
  { name: 'Moyale', x: 369.2, y: 155.8, label: 'right' },
  { name: 'Wajir', x: 431.7, y: 265.4, label: 'right' },
  { name: 'Mandera', x: 542.4, y: 131.2, label: 'left' },
  { name: 'Narok', x: 173.4, y: 439.7, label: 'left' },
  { name: 'Thika', x: 248.2, y: 436.6, label: 'right' },
  { name: 'Machakos', x: 259.5, y: 466.3, label: 'right' },
  { name: 'Kitui', x: 305.6, y: 457.1, label: 'right' },
  { name: 'Malindi', x: 434.8, y: 570.9, label: 'right' },
];

/** Curved route from the Nairobi HQ to a hub, bent toward the inside of the country. */
function arcPath(city) {
  const mx = (HQ.x + city.x) / 2;
  const my = (HQ.y + city.y) / 2;
  const dx = city.x - HQ.x;
  const dy = city.y - HQ.y;
  return `M ${HQ.x} ${HQ.y} Q ${mx - dy * 0.18} ${my + dx * 0.18} ${city.x} ${city.y}`;
}

const EASE = [0.22, 1, 0.36, 1];

// Label position classes for a 32px hit box centred on the dot.
const HUB_LABEL_POS = {
  right: 'left-[calc(100%-6px)] top-1/2 -translate-y-1/2',
  left: 'right-[calc(100%-6px)] top-1/2 -translate-y-1/2',
  top: 'bottom-[calc(100%-6px)] left-1/2 -translate-x-1/2',
};

const TOWN_LABEL_POS = {
  right: 'left-2 top-1/2 -translate-y-1/2',
  left: 'right-2 top-1/2 -translate-y-1/2',
};

export default function KenyaMap() {
  const [activeId, setActiveId] = useState('nairobi');
  const active = CITIES.find((c) => c.id === activeId) || CITIES[0];

  return (
    <div className="grid gap-5 lg:grid-cols-[1.08fr_0.92fr]">
      {/* Map frame */}
      <div className="glass-strong relative overflow-hidden rounded-[32px] p-2.5">
        <div
          className="relative overflow-hidden rounded-[24px] border border-white/10"
          style={{
            background:
              'radial-gradient(110% 80% at 72% 0%, rgb(255 138 61 / 0.2), transparent 58%), radial-gradient(90% 70% at 0% 100%, rgb(255 255 255 / 0.08), transparent 60%), #170d09',
          }}
        >
          {/* Frame labels */}
          <div className="pointer-events-none absolute left-4 top-4 z-20 flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85 backdrop-blur-md">
            <MapPin className="h-3 w-3 text-[#ffb27a]" />
            Kenya network
          </div>
          <div className="pointer-events-none absolute right-4 top-5 z-20 text-[10px] font-medium uppercase tracking-[0.2em] text-white/40">
            Tap a city
          </div>

          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="block h-auto w-full"
            role="img"
            aria-label="Map of Kenya showing seven delivery hubs, with Nairobi as the head office"
          >
            <defs>
              <linearGradient id="km-land" x1="0.1" y1="0" x2="0.85" y2="1">
                <stop offset="0%" stopColor="#ffd2a6" stopOpacity="0.34" />
                <stop offset="45%" stopColor="#ffffff" stopOpacity="0.13" />
                <stop offset="100%" stopColor="#ffffff" stopOpacity="0.05" />
              </linearGradient>
              <radialGradient id="km-hq" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#ff8a3d" stopOpacity="0.42" />
                <stop offset="100%" stopColor="#ff8a3d" stopOpacity="0" />
              </radialGradient>
              <pattern id="km-grid" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M60 0H0V60" fill="none" stroke="rgb(255 255 255 / 0.045)" />
              </pattern>
              <clipPath id="km-clip">
                <path d={KENYA_PATH} />
              </clipPath>
            </defs>

            {/* Backdrop grid */}
            <rect width={W} height={H} fill="url(#km-grid)" />

            {/* HQ glow */}
            <circle cx={HQ.x} cy={HQ.y} r="96" fill="url(#km-hq)" />

            {/* Soft rim under the border to lift the land off the glass */}
            <path
              d={KENYA_PATH}
              fill="none"
              stroke="rgb(255 220 190 / 0.12)"
              strokeWidth="5"
              strokeLinejoin="round"
            />

            {/* Land */}
            <path
              d={KENYA_PATH}
              fill="url(#km-land)"
              stroke="rgb(255 255 255 / 0.5)"
              strokeWidth="1.3"
              strokeLinejoin="round"
            />

            {/* Lakes, kept inside the border */}
            <g clipPath="url(#km-clip)">
              <path
                d={LAKE_TURKANA_PATH}
                fill="rgb(130 185 255 / 0.2)"
                stroke="rgb(185 220 255 / 0.34)"
                strokeWidth="0.8"
              />
              <path
                d={LAKE_VICTORIA_PATH}
                fill="rgb(130 185 255 / 0.2)"
                stroke="rgb(185 220 255 / 0.34)"
                strokeWidth="0.8"
              />
            </g>

            {/* Faint routes to every hub */}
            {CITIES.filter((c) => !c.hq).map((c) => (
              <path
                key={c.id}
                d={arcPath(c)}
                fill="none"
                stroke="rgb(255 255 255 / 0.22)"
                strokeWidth="1"
                strokeDasharray="3 6"
                strokeLinecap="round"
              />
            ))}

            {/* Active route draws itself. No exit animation: under reduced-motion
                settings an exit can stall and block the next route from mounting. */}
            {!active.hq && (
              <motion.path
                key={active.id}
                d={arcPath(active)}
                fill="none"
                stroke="#ffb27a"
                strokeWidth="1.8"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.65, ease: EASE }}
              />
            )}
          </svg>

          {/* Reference towns */}
          {TOWNS.map((t) => (
            <span
              key={t.name}
              aria-hidden="true"
              className="pointer-events-none absolute z-[5] hidden sm:block"
              style={{ left: `${(t.x / W) * 100}%`, top: `${(t.y / H) * 100}%` }}
            >
              <span className="absolute -left-[2.5px] -top-[2.5px] h-[5px] w-[5px] rounded-full bg-white/45 shadow-[0_0_0_2px_rgb(255_255_255/0.08)]" />
              <span
                className={`absolute whitespace-nowrap text-[9.5px] font-medium uppercase tracking-[0.08em] text-white/40 [text-shadow:0_1px_5px_rgb(20_10_5/0.9)] ${TOWN_LABEL_POS[t.label]}`}
              >
                {t.name}
              </span>
            </span>
          ))}

          {/* Hub pins */}
          {CITIES.map((c) => {
            const on = c.id === active.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveId(c.id)}
                aria-pressed={on}
                aria-label={`${c.name}: ${c.eta} delivery`}
                className="group absolute z-10 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full"
                style={{ left: `${(c.x / W) * 100}%`, top: `${(c.y / H) * 100}%` }}
              >
                {on && (
                  <motion.span
                    initial={{ scale: 1, opacity: 0.65 }}
                    animate={{ scale: [1, 2.2], opacity: [0.65, 0] }}
                    transition={{ duration: 1.9, repeat: Infinity, ease: 'easeOut' }}
                    className="pointer-events-none absolute inset-0 rounded-full border border-[#ffb27a]/70"
                  />
                )}
                <span
                  className={`relative grid place-items-center rounded-full transition-all duration-200 ${
                    on
                      ? 'h-4 w-4 bg-[#ff8a3d] shadow-[0_0_0_4px_rgb(255_138_61/0.22),0_0_18px_rgb(255_138_61/0.8)]'
                      : c.hq
                        ? 'h-3.5 w-3.5 bg-white shadow-[0_0_0_4px_rgb(255_255_255/0.16)] group-hover:scale-125'
                        : 'h-2.5 w-2.5 bg-white/75 shadow-[0_0_0_3px_rgb(255_255_255/0.12)] group-hover:scale-125 group-hover:bg-white'
                  }`}
                >
                  {on && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                </span>
                <span
                  className={`pointer-events-none absolute whitespace-nowrap text-[11px] font-medium tracking-[-0.01em] [text-shadow:0_1px_6px_rgb(20_10_5/0.95)] transition-colors duration-200 ${
                    HUB_LABEL_POS[c.label]
                  } ${on ? 'text-white' : 'text-white/70 group-hover:text-white'}`}
                >
                  {c.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Side panel: city chips + active hub details */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a delivery hub">
          {CITIES.map((c) => {
            const on = c.id === active.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setActiveId(c.id)}
                aria-pressed={on}
                className={`rounded-full border px-3.5 py-2 text-[12.5px] font-medium tracking-[-0.01em] transition duration-200 active:scale-95 ${
                  on
                    ? 'border-white/25 bg-white/15 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.25)]'
                    : 'border-white/10 bg-white/[0.04] text-white/65 hover:bg-white/10 hover:text-white'
                }`}
              >
                {c.name}
              </button>
            );
          })}
        </div>

        <motion.div
          key={active.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.24, ease: EASE }}
          className="glass-strong flex flex-1 flex-col rounded-[28px] p-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-white/50">
                Delivery to
              </p>
              <h3 className="mt-1.5 text-2xl font-extrabold tracking-tight">{active.name}</h3>
            </div>
            {active.hq && (
              <span className="mt-1 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/85">
                Head office
              </span>
            )}
          </div>

          <dl className="mt-5 grid grid-cols-2 border-y border-white/10">
            <div className="py-4 pr-4">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">
                Delivery time
              </dt>
              <dd className="mt-1 text-lg font-bold tabular-nums tracking-tight">{active.eta}</dd>
            </div>
            <div className="border-l border-white/10 py-4 pl-5">
              <dt className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/45">
                Delivery fee
              </dt>
              <dd className="mt-1 text-lg font-bold tabular-nums tracking-tight">{active.fee}</dd>
            </div>
          </dl>

          <p className="mt-5 text-[13px] leading-relaxed text-white/70">{active.note}</p>

          <div className="mt-auto pt-6">
            <div className="flex items-center gap-2 border-t border-white/10 pt-4 text-[12px] font-medium text-white/60">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff9a5c]" />
              {active.stat}
            </div>
            <p className="mt-2 text-[10px] uppercase tracking-[0.2em] text-white/30">
              Sample data for this demo
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
