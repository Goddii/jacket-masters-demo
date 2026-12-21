import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import PageShell from '../components/PageShell';
import KenyaMap from '../components/KenyaMap';

const EASE = [0.22, 1, 0.36, 1];

const STATS = [
  { value: '5,000+', label: 'Jackets delivered' },
  { value: '47', label: 'Counties reached' },
  { value: '4', label: 'Signature styles' },
  { value: '4.9', label: 'Average rating' },
];

const VALUES = [
  {
    title: 'Warmth without weight',
    body: 'Cloud-soft fill and a wind-resistant shell. A jacket that packs small, works hard and never feels bulky.',
  },
  {
    title: 'Cut for Kenyan weather',
    body: 'Tested on chilly Nairobi mornings, highland nights in Nyeri and breezy evenings in Mombasa.',
  },
  {
    title: 'Honest prices',
    body: 'KSh 4,999 to KSh 6,499. No import markups and no fake discounts. Pay with M-Pesa at checkout.',
  },
];

function StatCell({ stat, index }) {
  return (
    <div
      className={`py-6 ${
        index % 2 === 1 ? 'border-l border-white/12 pl-5' : ''
      } ${index >= 2 ? 'border-t border-white/12 sm:border-t-0' : ''} sm:px-6 ${
        index === 0 ? 'sm:border-l-0 sm:pl-0' : 'sm:border-l sm:border-white/12'
      } ${index === STATS.length - 1 ? 'sm:pr-0' : ''}`}
    >
      <p className="text-3xl font-extrabold tabular-nums tracking-tight sm:text-4xl">
        {stat.value}
      </p>
      <p className="mt-1 text-[12px] text-white/55">{stat.label}</p>
    </div>
  );
}

export default function About() {
  return (
    <PageShell>
      <div className="px-5 pb-20 pt-10 md:px-10 md:pt-14">
        <div className="mx-auto max-w-6xl">
          {/* Hero */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
          >
            <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
              Built in Nairobi.
              <br />
              <span className="text-outline">Worn everywhere.</span>
            </h1>
            <p className="mt-6 max-w-[52ch] text-base font-light leading-relaxed text-white/75 sm:text-lg">
              We make puffer jackets for Kenyan weather and Kenyan style. One studio on Banda Street,
              four signature jackets, and a courier route that reaches all 47 counties.
            </p>
          </motion.div>

          {/* Story */}
          <section className="mt-14 grid gap-8 border-t border-white/12 pt-10 lg:grid-cols-12 lg:gap-6">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:col-span-5 lg:max-w-[14ch]">
              One stall. Four jackets. One promise.
            </h2>
            <div className="max-w-[64ch] space-y-4 text-[15px] leading-relaxed text-white/70 lg:col-span-6 lg:col-start-7">
              <p>
                Jacket Masters began in 2023 at a small stall on Banda Street in Nairobi CBD. We had
                four jackets on a rail and a simple belief: you should not have to choose between
                staying warm and looking sharp.
              </p>
              <p>
                Cool July mornings in Nairobi, the highland chill in Nyeri and the evening breeze on
                the coast taught us what a jacket must do here. So we cut our puffers for this
                weather: light enough for the matatu, warm enough for 6am.
              </p>
              <p>
                Today the same studio sends jackets to Mombasa, Kisumu, Eldoret, Garissa and every
                county in between. Same styles, same honest prices, same promise on the label: made
                to be seen.
              </p>
            </div>
          </section>

          {/* Facts, on one quiet line */}
          <section aria-label="Jacket Masters in numbers" className="mt-12">
            <div className="grid grid-cols-2 border-y border-white/12 sm:grid-cols-4">
              {STATS.map((stat, i) => (
                <StatCell key={stat.label} stat={stat} index={i} />
              ))}
            </div>
          </section>

          {/* Delivery map */}
          <section className="mt-16 sm:mt-24">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="max-w-xl text-2xl font-extrabold tracking-tight sm:text-3xl">
                From Nairobi CBD to every corner of Kenya.
              </h2>
              <p className="max-w-xs text-xs leading-relaxed text-white/55">
                Free delivery inside Nairobi. Upcountry orders travel by courier to your town.
              </p>
            </div>
            <div className="mt-6">
              <KenyaMap />
            </div>
          </section>

          {/* Values */}
          <section className="mt-16 grid gap-8 border-t border-white/12 pt-10 sm:mt-24 lg:grid-cols-12 lg:gap-6">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl lg:col-span-5 lg:max-w-[14ch]">
              Three things we will not change.
            </h2>
            <div className="lg:col-span-6 lg:col-start-7">
              {VALUES.map((value, i) => (
                <div
                  key={value.title}
                  className={`grid gap-1.5 py-6 sm:grid-cols-[13rem_1fr] sm:gap-6 ${
                    i === 0 ? 'sm:pt-0' : 'border-t border-white/12'
                  }`}
                >
                  <h3 className="text-base font-bold tracking-tight">{value.title}</h3>
                  <p className="max-w-[56ch] text-sm leading-relaxed text-white/65">{value.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Closing call */}
          <section className="mt-16 grid gap-6 border-t border-white/12 pt-10 sm:mt-24 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Come feel the warmth in person.
              </h2>
              <p className="mt-3 max-w-[48ch] text-sm leading-relaxed text-white/65">
                Visit the studio on Banda Street, Nairobi CBD, Monday to Saturday, 9am to 6pm. Or
                shop online and let a rider bring it to you.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#2a1402] transition duration-200 ease-snappy hover:bg-white/90 active:scale-[0.97]"
              >
                Shop the collection
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center rounded-full border border-white/20 px-6 py-3 text-sm font-semibold text-white transition duration-200 ease-snappy hover:border-white/40 hover:bg-white/10 active:scale-[0.97]"
              >
                Talk to us
              </Link>
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
