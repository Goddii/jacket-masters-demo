import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  LogOut,
  Package,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  Upload,
  X,
} from 'lucide-react';
import { formatKes } from '../lib/products';

const DEFAULT_GRADIENT = ['#3a3841', '#2b2a31', '#1e1d23', '#0d0c10'];

const emptyForm = () => ({
  name: '',
  color: '',
  price: '',
  compareAt: '',
  chip: '',
  sizes: '',
  stock: {},
  tagline1: '',
  tagline2: '',
  description: '',
  image: '',
  imagePublicId: '',
  gradient: [...DEFAULT_GRADIENT],
});

function productToForm(p) {
  return {
    name: p.name || '',
    color: p.color || '',
    price: p.price != null ? String(p.price) : '',
    compareAt: p.compareAt != null ? String(p.compareAt) : '',
    chip: p.chip || '',
    sizes: (p.sizes || []).join(', '),
    stock: { ...(p.stock || {}) },
    tagline1: p.tagline?.[0] || '',
    tagline2: p.tagline?.[1] || '',
    description: p.description || '',
    image: p.image || '',
    imagePublicId: p.imagePublicId || '',
    gradient:
      Array.isArray(p.gradient) && p.gradient.length === 4
        ? [...p.gradient]
        : [...DEFAULT_GRADIENT],
  };
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Could not open the image file.'));
      img.onload = () => {
        const max = 1400;
        let width = img.naturalWidth || img.width;
        let height = img.naturalHeight || img.height;
        const scale = Math.min(1, max / Math.max(width, height));
        width = Math.max(1, Math.round(width * scale));
        height = Math.max(1, Math.round(height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/webp', 0.88));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

const inputClass =
  'w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-white/40 focus:bg-white/10';
const labelClass =
  'mb-1.5 block text-xs font-medium text-white/60';

function statusClass(status) {
  if (status === 'paid' || status === 'delivered')
    return 'bg-emerald-400/15 text-emerald-200';
  if (status === 'processing' || status === 'shipped')
    return 'bg-sky-400/15 text-sky-200';
  if (status === 'pending') return 'bg-amber-400/15 text-amber-200';
  if (status === 'cancelled' || status === 'failed')
    return 'bg-red-400/15 text-red-200';
  return 'bg-white/10 text-white/70';
}

const ORDER_STATUSES = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'paid', label: 'Paid' },
  { key: 'processing', label: 'Processing' },
  { key: 'shipped', label: 'Shipped' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
  { key: 'failed', label: 'Failed' },
];

const NEXT_STATUS = {
  pending: 'processing',
  paid: 'processing',
  processing: 'shipped',
  shipped: 'delivered',
};

export default function Seller() {
  const [checking, setChecking] = useState(true);
  const [authed, setAuthed] = useState(false);
  const [sellerEmail, setSellerEmail] = useState('');

  const [login, setLogin] = useState({ email: '', password: '' });
  const [loginError, setLoginError] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState('overview');
  const [overview, setOverview] = useState(null);
  const [loadingData, setLoadingData] = useState(false);
  const [dataError, setDataError] = useState('');

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState('');
  const [orderFilter, setOrderFilter] = useState('all');
  const [orderQuery, setOrderQuery] = useState('');
  const [updatingOrder, setUpdatingOrder] = useState(null);
  const [expandedOrder, setExpandedOrder] = useState(null);

  const [form, setForm] = useState(emptyForm());
  const [editingId, setEditingId] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoadingData(true);
    setDataError('');
    try {
      const res = await fetch('/api/seller/overview');
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      if (!res.ok || !data.ok) {
        setDataError(data.error || 'Could not load the dashboard.');
        return;
      }
      setOverview(data);
      setSellerEmail(data.seller || sellerEmail);
    } catch {
      setDataError('Could not reach the server. Try again.');
    } finally {
      setLoadingData(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadOrders = useCallback(async (status = 'all') => {
    setOrdersLoading(true);
    setOrdersError('');
    try {
      const url =
        status && status !== 'all'
          ? `/api/seller/orders?status=${encodeURIComponent(status)}`
          : '/api/seller/orders';
      const res = await fetch(url);
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        setAuthed(false);
        return;
      }
      if (!res.ok || !data.ok) {
        setOrdersError(data.error || 'Could not load orders.');
        return;
      }
      setOrders(data.orders || []);
    } catch {
      setOrdersError('Could not reach the server. Try again.');
    } finally {
      setOrdersLoading(false);
    }
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await fetch('/api/seller/session');
        const data = await res.json().catch(() => ({}));
        if (alive && data.loggedIn) {
          setAuthed(true);
          setSellerEmail(data.email || '');
        }
      } catch {
        /* ignore */
      }
      if (alive) setChecking(false);
    })();
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    if (authed) loadDashboard();
  }, [authed, loadDashboard]);

  useEffect(() => {
    if (authed && tab === 'orders') loadOrders(orderFilter);
  }, [authed, tab, orderFilter, loadOrders]);

  const submitLogin = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoggingIn(true);
    try {
      const res = await fetch('/api/seller/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(login),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setLoginError(data.error || 'Could not log in.');
        return;
      }
      setSellerEmail(data.email || login.email);
      setLogin({ email: '', password: '' });
      setAuthed(true);
    } catch {
      setLoginError('Could not reach the server. Try again.');
    } finally {
      setLoggingIn(false);
    }
  };

  const logout = async () => {
    try {
      await fetch('/api/seller/logout', { method: 'POST' });
    } catch {
      /* ignore */
    }
    setAuthed(false);
    setOverview(null);
    setOrders([]);
    setTab('overview');
  };

  const startNew = () => {
    setForm(emptyForm());
    setEditingId(null);
    setUploadError('');
    setFormError('');
    setSavedMsg('');
    setTab('form');
  };

  const startEdit = (p) => {
    setForm(productToForm(p));
    setEditingId(p.id);
    setUploadError('');
    setFormError('');
    setSavedMsg('');
    setTab('form');
  };

  const handleSizesChange = (value) => {
    const sizes = value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    setForm((f) => {
      const stock = {};
      for (const s of sizes) stock[s] = f.stock[s] ?? 0;
      return { ...f, sizes: value, stock };
    });
  };

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setUploadError('Choose an image file.');
      return;
    }
    setUploading(true);
    setUploadError('');
    try {
      const dataUrl = await compressImage(file);
      const res = await fetch('/api/seller/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        throw new Error(data.error || 'Could not upload the image.');
      }
      setForm((f) => ({
        ...f,
        image: data.url,
        imagePublicId: data.publicId || '',
      }));
    } catch (err) {
      setUploadError(err?.message || 'Could not upload the image.');
    } finally {
      setUploading(false);
    }
  };

  const saveProduct = async (e) => {
    e.preventDefault();
    setFormError('');
    setSavedMsg('');
    const sizes = form.sizes
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      name: form.name,
      color: form.color,
      price: form.price,
      compareAt: form.compareAt === '' ? null : form.compareAt,
      chip: form.chip,
      sizes,
      stock: Object.fromEntries(
        sizes.map((s) => [s, Number(form.stock[s]) || 0]),
      ),
      tagline: [form.tagline1, form.tagline2],
      description: form.description,
      image: form.image,
      imagePublicId: form.imagePublicId,
      gradient: form.gradient,
    };

    setSaving(true);
    try {
      const url = editingId
        ? `/api/products?id=${encodeURIComponent(editingId)}`
        : '/api/products';
      const res = await fetch(url, {
        method: editingId ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setFormError(data.error || 'Could not save the product.');
        return;
      }
      setSavedMsg(editingId ? 'Product updated.' : 'Product added.');
      setEditingId(null);
      setForm(emptyForm());
      setTab('products');
      await loadDashboard();
    } catch {
      setFormError('Could not reach the server. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const updateOrderStatus = async (orderRef, status) => {
    setUpdatingOrder(orderRef);
    try {
      const res = await fetch('/api/seller/orders', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ orderRef, status }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.ok) {
        setOrdersError(data.error || 'Could not update the order.');
        return;
      }
      setOrders((prev) =>
        prev.map((o) => (o.orderRef === orderRef ? data.order : o)),
      );
    } catch {
      setOrdersError('Could not reach the server. Try again.');
    } finally {
      setUpdatingOrder(null);
    }
  };

  if (checking) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[#1a120e] text-white">
        <p className="text-sm text-white/70">Checking seller session...</p>
      </div>
    );
  }

  /* ---------- Login screen ---------- */
  if (!authed) {
    return (
      <div className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#1a120e] px-5 text-white">
        <div
          aria-hidden="true"
          className="absolute inset-0 z-0"
          style={{
            background:
              'linear-gradient(135deg, #3a3841 0%, #2b2a31 46%, #1e1d23 76%, #0d0c10 100%)',
          }}
        />
        <div
          className="hero-deep pointer-events-none absolute inset-0 z-0"
          aria-hidden="true"
        />
        <div
          className="noise pointer-events-none absolute inset-0 z-10"
          aria-hidden="true"
        />

        <form
          onSubmit={submitLogin}
          className="glass-strong relative z-20 w-full max-w-md rounded-3xl p-8"
        >
          <h1 className="text-3xl font-extrabold tracking-tight">
            Seller login
          </h1>
          <p className="mt-2 text-sm text-white/65">
            Log in to update stock, manage orders and see your sales.
          </p>

          <div className="mt-6 flex flex-col gap-4">
            <div>
              <label className={labelClass}>Email</label>
              <input
                type="email"
                value={login.email}
                onChange={(e) =>
                  setLogin((l) => ({ ...l, email: e.target.value }))
                }
                placeholder="seller@example.com"
                autoComplete="username"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Password</label>
              <input
                type="password"
                value={login.password}
                onChange={(e) =>
                  setLogin((l) => ({ ...l, password: e.target.value }))
                }
                placeholder="Your seller password"
                autoComplete="current-password"
                className={inputClass}
              />
            </div>
          </div>

          {loginError && (
            <p
              role="alert"
              className="mt-4 rounded-2xl border border-red-300/30 bg-red-400/10 p-3 text-sm text-red-200"
            >
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="mt-6 w-full rounded-full bg-white py-3.5 text-sm font-bold text-[#2a1402] transition-transform duration-160 ease-out active:scale-[0.97] disabled:opacity-60"
          >
            {loggingIn ? 'Logging in...' : 'Log in'}
          </button>

          <Link
            to="/"
            className="mt-4 block text-center text-sm font-medium text-white/60 transition hover:text-white"
          >
            Back to the store
          </Link>
        </form>
      </div>
    );
  }

  /* ---------- Dashboard data ---------- */
  const stats = overview?.stats || {
    revenue: 0,
    paidOrders: 0,
    unitsSold: 0,
    pendingOrders: 0,
  };
  const products = overview?.products || [];
  const topProducts = overview?.topProducts || [];
  const recentOrders = overview?.recentOrders || [];
  const sizeList = form.sizes
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const tabs = [
    { key: 'overview', label: 'Overview', Icon: BarChart3 },
    { key: 'orders', label: 'Orders', Icon: ShoppingBag },
    { key: 'products', label: 'Products & stock', Icon: Package },
    {
      key: 'form',
      label: editingId ? 'Edit product' : 'Add product',
      Icon: editingId ? Pencil : Plus,
    },
  ];

  const filteredOrders = orders.filter((o) => {
    if (!orderQuery.trim()) return true;
    const q = orderQuery.toLowerCase();
    return (
      o.orderRef.toLowerCase().includes(q) ||
      (o.customerName || '').toLowerCase().includes(q) ||
      (o.phone || '').includes(q)
    );
  });

  return (
    <div className="relative min-h-dvh overflow-hidden bg-[#1a120e] text-white">
      <div
        aria-hidden="true"
        className="absolute inset-0 z-0"
        style={{
          background:
            'linear-gradient(135deg, #3a3841 0%, #2b2a31 46%, #1e1d23 76%, #0d0c10 100%)',
        }}
      />
      <div
        className="hero-deep pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
      />
      <div
        className="noise pointer-events-none absolute inset-0 z-10"
        aria-hidden="true"
      />

      <div className="relative z-20 mx-auto max-w-6xl px-5 py-8 md:px-10">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
              Seller dashboard
            </h1>
            <p className="mt-1 text-sm text-white/60">
              Signed in as {sellerEmail}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              View store
            </Link>
            <button
              onClick={logout}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10"
            >
              <LogOut className="h-3.5 w-3.5" />
              Log out
            </button>
          </div>
        </header>

        <div className="mb-8 flex flex-wrap items-center gap-1 border-b border-white/10">
          {tabs.map(({ key, label, Icon }) => (
            <button
              key={key}
              onClick={() => {
                setFormError('');
                setUploadError('');
                if (key === 'form' && !editingId) setForm(emptyForm());
                setTab(key);
              }}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                tab === key
                  ? 'border-white text-white'
                  : 'border-transparent text-white/55 hover:text-white/85'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
            </button>
          ))}
          <button
            onClick={() => {
              if (tab === 'orders') loadOrders(orderFilter);
              else loadDashboard();
            }}
            disabled={loadingData || ordersLoading}
            className="ml-auto inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm font-medium text-white/80 transition hover:bg-white/10 disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loadingData || ordersLoading ? 'animate-spin' : ''}`}
            />
            Refresh
          </button>
        </div>

        {dataError && (
          <p
            role="alert"
            className="mb-6 rounded-2xl border border-red-300/30 bg-red-400/10 p-4 text-sm text-red-200"
          >
            {dataError}
          </p>
        )}

        {/* ---------- Overview ---------- */}
        {tab === 'overview' && (
          <div className="flex flex-col gap-10">
            <section aria-label="Sales summary">
              <div className="grid grid-cols-2 divide-x divide-white/10 border-y border-white/10 sm:grid-cols-4">
                {[
                  { label: 'Total sales', value: formatKes(stats.revenue) },
                  { label: 'Paid orders', value: stats.paidOrders },
                  { label: 'Jackets sold', value: stats.unitsSold },
                  { label: 'Pending payments', value: stats.pendingOrders },
                ].map((s, i) => (
                  <div key={s.label} className="px-4 py-6 sm:px-6">
                    <p className="text-3xl font-extrabold tabular-nums tracking-tight sm:text-4xl">
                      {s.value}
                    </p>
                    <p className="mt-2 text-sm text-white/60">{s.label}</p>
                  </div>
                ))}
              </div>
            </section>

            <div className="grid gap-10 lg:grid-cols-2">
              <section>
                <h2 className="text-lg font-bold">Top products</h2>
                {topProducts.length === 0 ? (
                  <p className="mt-4 text-sm text-white/60">
                    No paid sales yet. Top products appear here after the first
                    M-Pesa payment.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
                    {topProducts.map((p, i) => (
                      <li
                        key={p.id}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="grid h-7 w-7 place-items-center rounded-full bg-white/10 text-xs font-bold tabular-nums">
                            {i + 1}
                          </span>
                          <div>
                            <p className="text-sm font-semibold">{p.name}</p>
                            <p className="text-xs text-white/55">
                              {p.units} sold
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-bold tabular-nums">
                          {formatKes(p.revenue)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section>
                <h2 className="text-lg font-bold">Recent orders</h2>
                {recentOrders.length === 0 ? (
                  <p className="mt-4 text-sm text-white/60">
                    No orders yet. New orders from checkout show here.
                  </p>
                ) : (
                  <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
                    {recentOrders.map((o) => (
                      <li key={o.orderRef} className="py-3 text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold">{o.orderRef}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusClass(
                              o.status,
                            )}`}
                          >
                            {o.status}
                          </span>
                        </div>
                        <p className="mt-1 text-white/70">
                          {o.customerName || 'Customer'} · {o.phone}
                        </p>
                        <p className="mt-1 text-xs text-white/55">
                          {o.items
                            .map(
                              (it) => `${it.name} (${it.size}) x${it.quantity}`,
                            )
                            .join(', ')}
                        </p>
                        <div className="mt-2 flex items-center justify-between text-xs text-white/60">
                          <span>
                            {o.createdAt
                              ? new Date(o.createdAt).toLocaleString()
                              : ''}
                          </span>
                          <span className="font-bold text-white tabular-nums">
                            {formatKes(o.total)}
                          </span>
                        </div>
                        {o.mpesaReceipt && (
                          <p className="mt-1 text-xs text-emerald-200/80">
                            M-Pesa receipt: {o.mpesaReceipt}
                          </p>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>

            <div className="flex flex-wrap gap-3 border-t border-white/10 pt-6">
              <button
                onClick={startNew}
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-[#2a1402] transition-transform duration-160 ease-out active:scale-[0.97]"
              >
                <Plus className="h-4 w-4" />
                Add new stock
              </button>
              <button
                onClick={() => setTab('products')}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-medium text-white/80 transition hover:bg-white/10"
              >
                <Package className="h-4 w-4" />
                Review prices and stock
              </button>
              <button
                onClick={() => setTab('orders')}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm font-medium text-white/80 transition hover:bg-white/10"
              >
                <ShoppingBag className="h-4 w-4" />
                Manage orders
              </button>
            </div>
          </div>
        )}

        {/* ---------- Orders ---------- */}
        {tab === 'orders' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-wrap gap-1">
                {ORDER_STATUSES.map((s) => (
                  <button
                    key={s.key}
                    onClick={() => setOrderFilter(s.key)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      orderFilter === s.key
                        ? 'bg-white text-[#2a1402]'
                        : 'border border-white/15 text-white/70 hover:bg-white/10'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
              <div className="relative ml-auto">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
                <input
                  value={orderQuery}
                  onChange={(e) => setOrderQuery(e.target.value)}
                  placeholder="Search ref, name or phone"
                  className="w-64 rounded-full border border-white/15 bg-white/5 py-2 pl-9 pr-4 text-sm text-white placeholder-white/35 outline-none transition focus:border-white/40 focus:bg-white/10"
                />
              </div>
            </div>

            {ordersError && (
              <p
                role="alert"
                className="rounded-2xl border border-red-300/30 bg-red-400/10 p-4 text-sm text-red-200"
              >
                {ordersError}
              </p>
            )}

            {ordersLoading ? (
              <p className="text-sm text-white/60">Loading orders...</p>
            ) : filteredOrders.length === 0 ? (
              <p className="text-sm text-white/60">
                No orders found for this filter.
              </p>
            ) : (
              <ul className="divide-y divide-white/10 border-y border-white/10">
                {filteredOrders.map((o) => {
                  const next = NEXT_STATUS[o.status];
                  const expanded = expandedOrder === o.orderRef;
                  return (
                    <li key={o.orderRef} className="py-4">
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          onClick={() =>
                            setExpandedOrder(expanded ? null : o.orderRef)
                          }
                          className="flex min-w-0 flex-1 flex-col text-left"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-semibold">{o.orderRef}</span>
                            <span
                              className={`rounded-full px-2 py-0.5 text-xs font-semibold ${statusClass(
                                o.status,
                              )}`}
                            >
                              {o.status}
                            </span>
                          </div>
                          <span className="mt-1 text-sm text-white/70">
                            {o.customerName || 'Customer'} · {o.phone}
                          </span>
                          <span className="text-xs text-white/55">
                            {o.createdAt
                              ? new Date(o.createdAt).toLocaleString()
                              : ''}
                          </span>
                        </button>
                        <span className="text-sm font-bold tabular-nums">
                          {formatKes(o.total)}
                        </span>
                        {next && (
                          <button
                            onClick={() => updateOrderStatus(o.orderRef, next)}
                            disabled={updatingOrder === o.orderRef}
                            className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#2a1402] transition-transform duration-160 ease-out active:scale-[0.97] disabled:opacity-60"
                          >
                            {updatingOrder === o.orderRef ? (
                              'Updating...'
                            ) : (
                              <>
                                <Truck className="h-3.5 w-3.5" />
                                Mark {next}
                              </>
                            )}
                          </button>
                        )}
                        {o.status !== 'cancelled' &&
                          o.status !== 'delivered' &&
                          o.status !== 'failed' && (
                            <button
                              onClick={() =>
                                updateOrderStatus(o.orderRef, 'cancelled')
                              }
                              disabled={updatingOrder === o.orderRef}
                              className="rounded-full border border-red-300/30 px-3 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-400/10 disabled:opacity-60"
                            >
                              Cancel
                            </button>
                          )}
                      </div>

                      {expanded && (
                        <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm">
                          <div className="grid gap-3 sm:grid-cols-2">
                            <div>
                              <p className="text-xs text-white/55">Customer</p>
                              <p className="mt-0.5 font-medium">
                                {o.customerName || 'Customer'}
                              </p>
                              <p className="text-xs text-white/60">{o.phone}</p>
                              {o.email && (
                                <p className="text-xs text-white/60">{o.email}</p>
                              )}
                            </div>
                            <div>
                              <p className="text-xs text-white/55">Delivery</p>
                              <p className="mt-0.5 font-medium">
                                {o.address || 'Pickup'}
                              </p>
                              {o.city && (
                                <p className="text-xs text-white/60">{o.city}</p>
                              )}
                              {o.notes && (
                                <p className="mt-1 text-xs text-white/60">
                                  Notes: {o.notes}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="mt-4">
                            <p className="text-xs text-white/55">Items</p>
                            <ul className="mt-1 divide-y divide-white/10">
                              {o.items.map((it, i) => (
                                <li
                                  key={i}
                                  className="flex items-center justify-between py-2"
                                >
                                  <span>
                                    {it.name} ({it.size}) × {it.quantity}
                                  </span>
                                  <span className="tabular-nums text-white/70">
                                    {formatKes(it.price * it.quantity)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          {o.mpesaReceipt && (
                            <p className="mt-3 text-xs text-emerald-200/80">
                              M-Pesa receipt: {o.mpesaReceipt}
                            </p>
                          )}
                          {o.resultCode && o.resultCode !== '0' && (
                            <p className="mt-1 text-xs text-red-200/80">
                              Result code: {o.resultCode}
                            </p>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}

        {/* ---------- Products ---------- */}
        {tab === 'products' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <h2 className="text-lg font-bold">Products and stock</h2>
              <button
                onClick={startNew}
                className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#2a1402] transition-transform duration-160 ease-out active:scale-[0.97]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add product
              </button>
            </div>

            {savedMsg && (
              <p className="rounded-2xl border border-emerald-300/30 bg-emerald-400/10 p-3 text-sm text-emerald-200">
                {savedMsg}
              </p>
            )}

            {products.length === 0 ? (
              <p className="text-sm text-white/60">No products yet.</p>
            ) : (
              <ul className="divide-y divide-white/10 border-y border-white/10">
                {products.map((p) => (
                  <li
                    key={p.id}
                    className="flex flex-wrap items-center gap-4 py-4"
                  >
                    <img
                      src={p.image}
                      alt={p.name}
                      className="h-16 w-16 rounded-xl bg-black/20 object-contain"
                    />
                    <div className="min-w-[160px] flex-1">
                      <p className="text-sm font-semibold">{p.name}</p>
                      <p className="text-xs text-white/55">
                        {p.color} · {p.id}
                      </p>
                      <p className="mt-1 text-sm font-bold tabular-nums">
                        {formatKes(p.price)}
                        {p.compareAt ? (
                          <span className="ml-2 text-xs font-medium text-white/40 line-through tabular-nums">
                            {formatKes(p.compareAt)}
                          </span>
                        ) : null}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-xs text-white/70">
                      {p.sizes.map((s) => (
                        <span
                          key={s}
                          className={`inline-flex items-center gap-1 rounded-full px-2 py-1 ${
                            Number(p.stock?.[s]) > 0
                              ? 'bg-white/10'
                              : 'bg-red-400/15 text-red-200'
                          }`}
                        >
                          {s}: {Number(p.stock?.[s]) || 0}
                        </span>
                      ))}
                    </div>
                    <button
                      onClick={() => startEdit(p)}
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-white/80 transition hover:bg-white/10"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* ---------- Add / edit product ---------- */}
        {tab === 'form' && (
          <form
            onSubmit={saveProduct}
            className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8"
          >
            <div className="mb-6 flex items-center justify-between gap-3 border-b border-white/10 pb-4">
              <h2 className="text-lg font-bold">
                {editingId ? `Edit ${editingId}` : 'Add new product'}
              </h2>
              <button
                type="button"
                onClick={() => setTab(editingId ? 'products' : 'overview')}
                className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/70 transition hover:bg-white/10"
                aria-label="Close form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              <div className="flex flex-col gap-4">
                <div>
                  <label className={labelClass}>Product name</label>
                  <input
                    value={form.name}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, name: e.target.value }))
                    }
                    placeholder="Onyx Puffer"
                    className={inputClass}
                  />
                  {editingId && (
                    <p className="mt-1 text-xs text-white/45">
                      Product ID: {editingId}
                    </p>
                  )}
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Colour</label>
                    <input
                      value={form.color}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, color: e.target.value }))
                      }
                      placeholder="Midnight Black"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Badge text</label>
                    <input
                      value={form.chip}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, chip: e.target.value }))
                      }
                      placeholder="New drop"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Price in KSh</label>
                    <input
                      type="number"
                      min="1"
                      value={form.price}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, price: e.target.value }))
                      }
                      placeholder="6499"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>
                      Compare-at price in KSh (optional)
                    </label>
                    <input
                      type="number"
                      min="1"
                      value={form.compareAt}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, compareAt: e.target.value }))
                      }
                      placeholder="8999"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Sizes (separate with commas)</label>
                  <input
                    value={form.sizes}
                    onChange={(e) => handleSizesChange(e.target.value)}
                    placeholder="38, 40, 42"
                    className={inputClass}
                  />
                </div>

                {sizeList.length > 0 && (
                  <div>
                    <label className={labelClass}>Stock for each size</label>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      {sizeList.map((size) => (
                        <div key={size}>
                          <span className="mb-1 block text-xs text-white/60">
                            Size {size}
                          </span>
                          <input
                            type="number"
                            min="0"
                            value={form.stock[size] ?? 0}
                            onChange={(e) =>
                              setForm((f) => ({
                                ...f,
                                stock: {
                                  ...f.stock,
                                  [size]: e.target.value,
                                },
                              }))
                            }
                            className={inputClass}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className={labelClass}>Tagline line 1</label>
                    <input
                      value={form.tagline1}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, tagline1: e.target.value }))
                      }
                      placeholder="Stealthy warmth,"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className={labelClass}>Tagline line 2</label>
                    <input
                      value={form.tagline2}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, tagline2: e.target.value }))
                      }
                      placeholder="quiet luxury"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, description: e.target.value }))
                    }
                    placeholder="Describe the jacket..."
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="flex flex-col gap-5">
                <div>
                  <label className={labelClass}>Product image</label>
                  <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
                    {form.image ? (
                      <img
                        src={form.image}
                        alt="Product preview"
                        className="h-48 w-full rounded-xl bg-black/20 object-contain"
                      />
                    ) : (
                      <div className="grid h-48 w-full place-items-center rounded-xl bg-black/20 text-sm text-white/40">
                        No image yet
                      </div>
                    )}
                    <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-sm font-bold text-[#2a1402] transition-transform duration-160 ease-out active:scale-[0.97]">
                      <Upload className="h-3.5 w-3.5" />
                      {uploading
                        ? 'Uploading to Cloudinary...'
                        : form.image
                          ? 'Replace image'
                          : 'Upload image'}
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleFile}
                        disabled={uploading}
                        className="hidden"
                      />
                    </label>
                    <p className="text-xs text-white/50">
                      PNG, JPG or WebP. The image is resized and uploaded to
                      Cloudinary.
                    </p>
                    {uploadError && (
                      <p
                        role="alert"
                        className="rounded-xl border border-red-300/30 bg-red-400/10 p-3 text-sm text-red-200"
                      >
                        {uploadError}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className={labelClass}>Background colours</label>
                  <div className="grid grid-cols-4 gap-3">
                    {form.gradient.map((color, i) => (
                      <label key={i} className="flex flex-col gap-1">
                        <input
                          type="color"
                          value={color}
                          onChange={(e) =>
                            setForm((f) => {
                              const gradient = [...f.gradient];
                              gradient[i] = e.target.value;
                              return { ...f, gradient };
                            })
                          }
                          className="h-10 w-full cursor-pointer rounded-lg border border-white/15 bg-transparent"
                        />
                        <span className="text-center text-xs text-white/45">
                          Colour {i + 1}
                        </span>
                      </label>
                    ))}
                  </div>
                  <p className="mt-1 text-xs text-white/50">
                    These colours make the backdrop behind the jacket.
                  </p>
                </div>
              </div>
            </div>

            {formError && (
              <p
                role="alert"
                className="mt-5 rounded-2xl border border-red-300/30 bg-red-400/10 p-4 text-sm text-red-200"
              >
                {formError}
              </p>
            )}

            <div className="mt-6 flex flex-wrap gap-3 border-t border-white/10 pt-6">
              <button
                type="submit"
                disabled={saving || uploading}
                className="rounded-full bg-white px-6 py-3 text-sm font-bold text-[#2a1402] transition-transform duration-160 ease-out active:scale-[0.97] disabled:opacity-60"
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Save changes'
                    : 'Add product'}
              </button>
              <button
                type="button"
                onClick={() => setTab(editingId ? 'products' : 'overview')}
                className="rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-white/80 transition hover:bg-white/10"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}