import { useEffect, useState } from "react";
import { Boxes, ClipboardList, PackagePlus, Pencil, Plus, Search, TrendingUp, Wallet, AlertTriangle } from "lucide-react";
import { api, qs } from "../api";
import Pagination from "../components/Pagination";
import ProductFormModal from "../components/ProductFormModal";
import { ErrorBox, Modal, Spinner, StatCard, StatusBadge } from "../components/Ui";
import { useToast } from "../context/ToastContext";
import { dateTimeText, money } from "../utils";

function RestockForm({ product, onClose, onSaved }) {
  const toast = useToast();
  const [qty, setQty] = useState("10");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api.post("/seller/products/" + product._id + "/restock", { qty: Number(qty) });
      toast.success("Stock updated");
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Restock product" onClose={onClose}>
      <p className="text-sm text-slate-600">{product.title}</p>
      <p className="mb-4 text-sm text-slate-500">Current stock: <b>{product.stock}</b></p>
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">How many pieces do you add?</label>
          <input className="input" type="number" min="1" required value={qty} onChange={(e) => setQty(e.target.value)} />
        </div>
        <ErrorBox message={error} />
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy}>{busy ? "Saving..." : "Add stock"}</button>
        </div>
      </form>
    </Modal>
  );
}

const SELLER_ENDPOINTS = { create: "/seller/products", update: (id) => "/seller/products/" + id };

function SellerOrders() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  useEffect(() => {
    api.get("/seller/orders" + qs({ page, limit: 10 })).then(setData).catch((e) => setError(e.message));
  }, [page]);
  if (error) return <ErrorBox message={error} />;
  if (!data) return <Spinner />;
  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50">
            <tr><th className="th">Order</th><th className="th">Customer</th><th className="th">My items</th><th className="th">My amount</th><th className="th">Status</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.items.map((o) => (
              <tr key={o._id} className="hover:bg-slate-50">
                <td className="td"><div className="font-mono text-xs">#{String(o._id).slice(-6).toUpperCase()}</div><div className="text-xs text-slate-400">{dateTimeText(o.createdAt)}</div></td>
                <td className="td">{o.customer}<div className="text-xs text-slate-400">{o.city}</div></td>
                <td className="td text-sm">{o.items.map((i) => <div key={i.productId}>{i.qty} x {i.title}</div>)}</td>
                <td className="td font-medium">{money(o.total)}</td>
                <td className="td"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
            {data.items.length === 0 && <tr><td className="td py-10 text-center text-slate-400" colSpan="5">No orders for your products yet.</td></tr>}
          </tbody>
        </table>
      </div>
      <div className="pb-4"><Pagination page={data.page} pages={data.pages} onChange={setPage} /></div>
    </div>
  );
}

export default function Seller() {
  const [stats, setStats] = useState(null);
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [tab, setTab] = useState("products");
  const [modal, setModal] = useState(null); // { type: "add" | "edit" | "restock", product }

  const loadStats = () => api.get("/seller/stats").then(setStats).catch((e) => setError(e.message));
  const loadList = () =>
    api
      .get("/seller/products" + qs({ page, search: query, lowStock: lowOnly ? "true" : "", limit: 10 }))
      .then(setList)
      .catch((e) => setError(e.message));

  useEffect(() => { loadStats(); }, []);
  useEffect(() => { loadList(); }, [page, query, lowOnly]);

  const saved = () => {
    setModal(null);
    loadStats();
    loadList();
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl">Seller dashboard</h1>
          <p className="text-sm text-slate-500">Manage your products and stock.</p>
        </div>
        <button className="btn-primary" onClick={() => setModal({ type: "add" })}>
          <Plus className="h-4 w-4" /> Add product
        </button>
      </div>

      <ErrorBox message={error} />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Boxes} label="My products" value={stats ? stats.products.toLocaleString() : "..."} />
        <StatCard icon={TrendingUp} label="Units sold" value={stats ? stats.unitsSold.toLocaleString() : "..."} tone="green" />
        <StatCard icon={Wallet} label="Revenue" value={stats ? money(stats.revenue) : "..."} tone="amber" />
        <StatCard icon={AlertTriangle} label="Low stock (5 or less)" value={stats ? stats.lowStock : "..."} tone="red" />
      </div>

      <div className="mb-4 flex gap-2">
        {[["products", "My products", Boxes], ["orders", "Orders", ClipboardList]].map(([id, label, Icon]) => (
          <button key={id} onClick={() => setTab(id)} className={"inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition " + (tab === id ? "bg-brand-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50")}>
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>

      {tab === "orders" && <SellerOrders />}

      <div className={"grid gap-6 lg:grid-cols-[1fr_320px] " + (tab === "orders" ? "hidden" : "")}>
        <div className="card overflow-hidden">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 p-4">
            <form
              className="relative flex-1"
              onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search); }}
            >
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input className="input !pl-9" placeholder="Search my products..." value={search} onChange={(e) => setSearch(e.target.value)} />
            </form>
            <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
              <input type="checkbox" className="h-4 w-4 rounded border-slate-300" checked={lowOnly} onChange={(e) => { setPage(1); setLowOnly(e.target.checked); }} />
              Low stock only
            </label>
          </div>

          {!list ? (
            <Spinner />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="th">Product</th><th className="th">Price</th><th className="th">Stock</th><th className="th text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {list.items.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50">
                      <td className="td">
                        <div className="font-medium text-slate-900">{p.title}</div>
                        <div className="text-xs text-slate-400">{p.category}</div>
                      </td>
                      <td className="td">
                        {money(Math.round(p.price * (1 - (p.discount || 0) / 100)))}
                        {p.discount > 0 && <span className="ml-1 text-xs text-accent-700">-{p.discount}%</span>}
                      </td>
                      <td className="td">
                        <span className={"badge " + (p.stock === 0 ? "bg-red-100 text-red-700" : p.stock <= 5 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-700")}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="td">
                        <div className="flex justify-end gap-2">
                          <button className="btn-outline btn-sm" onClick={() => setModal({ type: "restock", product: p })}>
                            <PackagePlus className="h-3.5 w-3.5" /> Restock
                          </button>
                          <button className="btn-outline btn-sm" onClick={() => setModal({ type: "edit", product: p })}>
                            <Pencil className="h-3.5 w-3.5" /> Edit
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {list.items.length === 0 && (
                    <tr><td className="td py-10 text-center text-slate-400" colSpan="4">No products found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
          {list && <div className="pb-4"><Pagination page={list.page} pages={list.pages} onChange={setPage} /></div>}
        </div>

        <aside className="card h-fit p-5">
          <h2 className="mb-3 text-base">Recent stock activity</h2>
          <p className="mb-3 text-xs text-slate-400">Written automatically by the checkout, cancel and restock procedures.</p>
          <ul className="space-y-3">
            {stats && stats.recentActivity.length === 0 && <li className="text-sm text-slate-400">Nothing yet.</li>}
            {(stats ? stats.recentActivity : []).map((a) => (
              <li key={a.id} className="flex items-start justify-between gap-3 text-sm">
                <div>
                  <div className="line-clamp-1 font-medium text-slate-800">{a.title}</div>
                  <div className="text-xs capitalize text-slate-400">{a.reason.replace("_", " ")} | {dateTimeText(a.date)}</div>
                </div>
                <span className={"badge " + (a.change < 0 ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700")}>
                  {a.change > 0 ? "+" : ""}{a.change}
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {modal && modal.type === "add" && <ProductFormModal endpoints={SELLER_ENDPOINTS} onClose={() => setModal(null)} onSaved={saved} />}
      {modal && modal.type === "edit" && <ProductFormModal product={modal.product} endpoints={SELLER_ENDPOINTS} onClose={() => setModal(null)} onSaved={saved} />}
      {modal && modal.type === "restock" && <RestockForm product={modal.product} onClose={() => setModal(null)} onSaved={saved} />}
    </div>
  );
}
