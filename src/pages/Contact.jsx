import { useId, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  Clock,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PageShell from '../components/PageShell';

const EASE = [0.22, 1, 0.36, 1];

const CHANNELS = [
  {
    Icon: MessageCircle,
    label: 'WhatsApp & calls',
    value: '+254 712 345 678',
    hint: 'Fastest reply, Mon–Sat 9am–6pm EAT',
    href: 'https://wa.me/254712345678',
    external: true,
  },
  {
    Icon: Mail,
    label: 'Email',
    value: 'hello@jacketmasters.co.ke',
    hint: 'We reply within one business day',
    href: 'mailto:hello@jacketmasters.co.ke',
  },
  {
    Icon: MapPin,
    label: 'Studio & pickup',
    value: 'Banda Street, Nairobi CBD',
    hint: 'Free pickup. Most orders ready in 2 hours',
    to: '/about',
  },
  {
    Icon: Instagram,
    label: 'Instagram',
    value: '@jacketmasters.ke',
    hint: 'New drops, fit checks and restocks',
    href: 'https://instagram.com/jacketmasters.ke',
    external: true,
  },
];

const TOPICS = [
  'Order help',
  'Sizing advice',
  'Delivery question',
  'Returns & exchanges',
  'Bulk or corporate order',
];

const FAQS = [
  {
    q: 'How long does delivery take?',
    a: 'Nairobi orders arrive the same day or the next morning, and delivery inside Nairobi is free. Upcountry orders reach Mombasa, Nakuru, Nyeri, Kisumu, Eldoret and Garissa in 1–3 days by courier.',
  },
  {
    q: 'How do I pick the right size?',
    a: 'Our puffers come in sizes 34 to 42, sized by chest in inches. If you are between sizes, send your height and chest to our WhatsApp and we will tell you which size fits. Size exchanges are free within 7 days when tags are intact.',
  },
  {
    q: 'Can I pay with M-Pesa?',
    a: 'Yes. Choose M-Pesa at checkout and confirm the prompt on your phone. We also accept cash on pickup at the Nairobi CBD studio.',
  },
  {
    q: 'Can I try a jacket before I buy?',
    a: 'Come to the studio on Banda Street, Nairobi CBD, Monday to Saturday from 9am to 6pm. All four styles are on the rail in every size. Online pickup orders are usually ready in 2 hours.',
  },
  {
    q: 'What if my jacket has a problem?',
    a: 'Every Jacket Masters puffer has a 14-day exchange or return window on unworn items with tags. If there is a stitching or zip fault, we repair or replace the jacket at no cost.',
  },
];

const FIELD =
  'w-full rounded-xl border border-white/12 bg-white/[0.05] px-4 py-3 text-sm text-white placeholder:text-white/35 outline-none transition-[border-color,background-color,box-shadow] duration-200 ease-snappy focus:border-white/45 focus:bg-white/[0.08] focus:ring-2 focus:ring-white/15';
const LABEL = 'mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.18em] text-white/55';

function ChannelRow({ channel }) {
  const { Icon, label, value, hint, href, to, external } = channel;
  const inner = (
    <>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/45">
          <Icon className="h-3.5 w-3.5" strokeWidth={1.8} />
          {label}
        </span>
        <span className="mt-1.5 block break-words text-[17px] font-semibold tracking-[-0.01em] text-white transition-colors duration-200 ease-snappy group-hover:text-[#ffd2b0] sm:text-lg">
          {value}
        </span>
        <span className="mt-1 block text-[13px] leading-relaxed text-white/55">{hint}</span>
      </span>
      <ArrowUpRight
        className="mt-1 h-4 w-4 shrink-0 text-white/35 transition duration-200 ease-snappy group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white"
        strokeWidth={1.8}
      />
    </>
  );
  const cls = 'group flex items-start justify-between gap-4 border-b border-white/12 py-5';

  if (to) {
    return (
      <Link to={to} className={cls}>
        {inner}
      </Link>
    );
  }
  return (
    <a href={href} className={cls} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
      {inner}
    </a>
  );
}

function FaqItem({ item, open, onToggle }) {
  const panelId = useId();
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full items-center justify-between gap-4 px-5 py-[18px] text-left text-sm font-semibold tracking-[-0.01em] text-white"
      >
        {item.q}
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-white/55 transition-transform duration-200 ease-snappy motion-reduce:transition-none ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>
      {/* CSS grid rows animate the answer open and closed without JS measuring. */}
      <div
        id={panelId}
        className={`grid transition-[grid-template-rows,opacity] duration-300 ease-snappy motion-reduce:transition-none ${
          open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
        }`}
      >
        <div className="overflow-hidden">
          <p className="max-w-[68ch] px-5 pb-5 text-[13px] leading-relaxed text-white/65">
            {item.a}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', topic: TOPICS[0], message: '' });
  const [sent, setSent] = useState(false);
  const [openFaq, setOpenFaq] = useState(0);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function handleSubmit(e) {
    e.preventDefault();
    setSent(true);
  }

  function resetForm() {
    setForm({ name: '', email: '', topic: TOPICS[0], message: '' });
    setSent(false);
  }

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
            <h1 className="text-4xl font-extrabold leading-[1.02] tracking-[-0.035em] sm:text-6xl">
              Talk to us.
            </h1>
            <p className="mt-5 max-w-[52ch] text-base font-light leading-relaxed text-white/75 sm:text-lg">
              Questions about sizes, delivery or an order? Call, WhatsApp, email or come by the
              studio in Nairobi CBD. A real person answers.
            </p>
          </motion.div>

          {/* Channels + form */}
          <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <div className="border-t border-white/12">
                {CHANNELS.map((channel) => (
                  <ChannelRow key={channel.label} channel={channel} />
                ))}
              </div>

              <p className="mt-6 flex items-start gap-2.5 text-[13px] leading-relaxed text-white/60">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-white/45" strokeWidth={1.8} />
                <span>
                  <span className="font-semibold text-white/85">Studio hours:</span> Monday –
                  Saturday, 9:00am – 6:00pm EAT. Closed on Sunday and public holidays. WhatsApp
                  replies continue until 8pm.
                </span>
              </p>
              <p className="mt-4 text-[11px] text-white/35">
                Sample contact details for this demo store.
              </p>
            </div>

            {/* Message form: the one glass surface in this column, because it is a single task. */}
            <div className="glass-strong rounded-[28px] p-6 sm:p-8 lg:col-span-7">
              <h2 className="text-2xl font-extrabold tracking-tight">Tell us how we can help.</h2>

              {sent ? (
                <motion.div
                  key="sent"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.24, ease: EASE }}
                  role="status"
                  className="mt-6"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-[#d94300]">
                    <Check className="h-4 w-4" strokeWidth={2.4} />
                  </span>
                  <h3 className="mt-4 text-lg font-extrabold tracking-tight">
                    Thanks, {form.name.split(' ')[0] || 'friend'}.
                  </h3>
                  <p className="mt-2 max-w-[52ch] text-[13px] leading-relaxed text-white/65">
                    This is a demo form, so your message was not sent. For a real reply, reach us
                    on WhatsApp at +254 712 345 678 or email hello@jacketmasters.co.ke.
                  </p>
                  <button
                    type="button"
                    onClick={resetForm}
                    className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white transition duration-200 ease-snappy hover:border-white/40 hover:bg-white/10 active:scale-[0.97]"
                  >
                    Write another message
                  </button>
                </motion.div>
              ) : (
                <motion.form
                  key="form"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleSubmit}
                  className="mt-6 space-y-4"
                >
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-name" className={LABEL}>
                        Your name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        autoComplete="name"
                        value={form.name}
                        onChange={update('name')}
                        placeholder="Wanjiku Kamau"
                        className={FIELD}
                      />
                    </div>
                    <div>
                      <label htmlFor="contact-email" className={LABEL}>
                        Email address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        autoComplete="email"
                        value={form.email}
                        onChange={update('email')}
                        placeholder="you@example.co.ke"
                        className={FIELD}
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-topic" className={LABEL}>
                      What is it about?
                    </label>
                    <div className="relative">
                      <select
                        id="contact-topic"
                        value={form.topic}
                        onChange={update('topic')}
                        className={`${FIELD} appearance-none pr-10`}
                      >
                        {TOPICS.map((topic) => (
                          <option key={topic} value={topic} className="bg-[#241812] text-white">
                            {topic}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-white/50" />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="contact-message" className={LABEL}>
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      required
                      rows={5}
                      value={form.message}
                      onChange={update('message')}
                      placeholder="Tell us your size, town or order number, and what you need."
                      className={`${FIELD} resize-none`}
                    />
                  </div>

                  <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#2a1402] transition duration-200 ease-snappy hover:bg-white/90 active:scale-[0.97]"
                    >
                      Send message
                      <Send className="h-4 w-4" />
                    </button>
                    <p className="text-[11px] leading-relaxed text-white/40">
                      Demo form. Nothing is sent or stored yet.
                    </p>
                  </div>
                </motion.form>
              )}
            </div>
          </div>

          {/* FAQ: one panel, divided by hairlines. */}
          <section className="mt-16 max-w-3xl border-t border-white/12 pt-10 sm:mt-24">
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Questions we hear most.
            </h2>
            <div className="glass mt-6 divide-y divide-white/10 overflow-hidden rounded-[26px]">
              {FAQS.map((item, i) => (
                <FaqItem
                  key={item.q}
                  item={item}
                  open={openFaq === i}
                  onToggle={() => setOpenFaq(openFaq === i ? null : i)}
                />
              ))}
            </div>
          </section>
        </div>
      </div>
    </PageShell>
  );
}
