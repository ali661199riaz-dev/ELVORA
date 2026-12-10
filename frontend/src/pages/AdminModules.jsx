import { useEffect, useState } from "react";
import { Mail, MailOpen, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { api, qs } from "../api";
import { Panel, Table } from "../components/AdminParts";
import Pagination from "../components/Pagination";
import ProductFormModal from "../components/ProductFormModal";
import { ErrorBox, Modal, Spinner } from "../components/Ui";
import { useConfirm } from "../context/ConfirmContext";
import { useToast } from "../context/ToastContext";
import { dateText, dateTimeText, money } from "../utils";

// A small search box used on several tabs
function SearchBar({ value, onSearch, placeholder }) {
  const [text, setText] = useState(value);
  return (
    <form className="relative mb-4 max-w-sm" onSubmit={(e) => { e.preventDefault(); onSearch(text); }}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <input className="input !pl-9" placeholder={placeholder} value={text} onChange={(e) => setText(e.target.value)} />
    </form>
  );
}

// Loads a paged list from the API and reloads when page / filters change
function useList(path, params) {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const key = JSON.stringify(params);
  const load = () => api.get(path + qs(params)).then((d) => { setData(d); setError(""); }).catch((e) => setError(e.message));
  useEffect(() => { setData(null); load(); }, [key]);
  return { data, error, reload: load };
}

// ---------------- Products ----------------
const ADMIN_ENDPOINTS = { create: "/admin/products", update: (id) => "/admin/products/" + id };

export function ProductsTab() {
  const toast = useToast();
  const confirm = useConfirm();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data, error, reload } = useList("/admin/products", { page, search, limit: 10 });
  const [discountFor, setDiscountFor] = useState(null);
  const [discount, setDiscount] = useState("0");
  const [form, setForm] = useState(null); // { product } for edit, {} for add

  const remove = async (p) => {
    const ok = await confirm({ title: "Delete this product?", message: p.title + " will be removed from the shop, carts and wishlists.", confirmText: "Yes, delete", danger: true });
    if (!ok) return;
    try { await api.del("/admin/products/" + p._id); toast.success("Product deleted"); reload(); } catch (e) { toast.error(e.message); }
  };

  const saveDiscount = async (e) => {
    e.preventDefault();
    try {
      await api.put("/admin/products/" + discountFor._id + "/discount", { discount: Number(discount) });
      toast.success("Discount updated");
      setDiscountFor(null);
      reload();
    } catch (err) { toast.error(err.message); }
  };

  return (
    <Panel
      title="Products"
      note="Add a product with photos, edit details, change the discount or remove a product."
      action={<button className="btn-primary btn-sm" onClick={() => setForm({})}><Plus className="h-3.5 w-3.5" /> Add product</button>}
    >
      <SearchBar value={search} placeholder="Search products..." onSearch={(t) => { setPage(1); setSearch(t); }} />
      <ErrorBox message={error} />
      {!data ? <Spinner /> : (
        <>
          <Table
            head={["Product", "Seller", "Price", "Discount", "Stock", ""]}
            rows={data.items.map((p) => [
              <span><span className="block font-medium text-slate-900">{p.title}</span><span className="text-xs text-slate-400">{p.category}</span></span>,
              p.sellerName,
              money(p.price),
              p.discount > 0 ? p.discount + "%" : "-",
              <span className={"badge " + (p.stock === 0 ? "bg-red-100 text-red-700" : p.stock <= 5 ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-700")}>{p.stock}</span>,
              <div className="flex justify-end gap-2">
                <button className="btn-outline btn-sm" onClick={() => setForm({ product: p })}><Pencil className="h-3.5 w-3.5" /> Edit</button>
                <button className="btn-outline btn-sm" onClick={() => { setDiscountFor(p); setDiscount(String(p.discount || 0)); }}>% Discount</button>
                <button className="btn-outline btn-sm !border-red-200 !text-red-600" onClick={() => remove(p)}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>,
            ])}
          />
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
      {form && (
        <ProductFormModal
          product={form.product}
          endpoints={ADMIN_ENDPOINTS}
          askSeller
          onClose={() => setForm(null)}
          onSaved={() => { setForm(null); reload(); }}
        />
      )}
      {discountFor && (
        <Modal title="Change discount" onClose={() => setDiscountFor(null)}>
          <p className="mb-4 text-sm text-slate-600">{discountFor.title}</p>
          <form onSubmit={saveDiscount} className="space-y-4">
            <div><label className="label">Discount (%)</label><input className="input" type="number" min="0" max="100" required value={discount} onChange={(e) => setDiscount(e.target.value)} /></div>
            <div className="flex justify-end gap-2"><button type="button" className="btn-outline" onClick={() => setDiscountFor(null)}>Cancel</button><button className="btn-primary">Save</button></div>
          </form>
        </Modal>
      )}
    </Panel>
  );
}

// ---------------- Customers and sellers ----------------
export function CustomersTab() {
  const [role, setRole] = useState("customer");
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const { data, error } = useList("/admin/customers", { role, page, search, limit: 10 });

  return (
    <Panel title="Users" note="Customers and sellers, with how many orders they made.">
      <div className="mb-4 flex gap-2">
        {[["customer", "Customers"], ["seller", "Sellers"]].map(([k, l]) => (
          <button key={k} onClick={() => { setPage(1); setRole(k); }} className={(role === k ? "btn-primary" : "btn-outline") + " btn-sm"}>{l}</button>
        ))}
      </div>
      <SearchBar value={search} placeholder="Search name or email..." onSearch={(t) => { setPage(1); setSearch(t); }} />
      <ErrorBox message={error} />
      {!data ? <Spinner /> : (
        <>
          <Table
            head={["Name", "Email", "City", "Joined", "Orders", "Spent"]}
            rows={data.items.map((u) => [u.name, u.email, (u.address && u.address.city) || "-", dateText(u.createdAt), u.orders, money(u.spent)])}
          />
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </Panel>
  );
}

// ---------------- Reviews ----------------
export function ReviewsTab() {
  const toast = useToast();
  const confirm = useConfirm();
  const [page, setPage] = useState(1);
  const [low, setLow] = useState(false);
  const { data, error, reload } = useList("/admin/reviews", { page, maxRating: low ? 2 : "", limit: 10 });

  const remove = async (r) => {
    const ok = await confirm({ title: "Delete this review?", message: "It will disappear from the product page.", confirmText: "Yes, delete", danger: true });
    if (!ok) return;
    try { await api.del("/admin/reviews/" + r.id); toast.success("Review deleted"); reload(); } catch (e) { toast.error(e.message); }
  };

  return (
    <Panel title="Reviews" note="Remove reviews that break the rules.">
      <label className="mb-4 flex cursor-pointer items-center gap-2 text-sm text-slate-600">
        <input type="checkbox" className="h-4 w-4 rounded border-slate-300" checked={low} onChange={(e) => { setPage(1); setLow(e.target.checked); }} /> Only low ratings (1 and 2 stars)
      </label>
      <ErrorBox message={error} />
      {!data ? <Spinner /> : (
        <>
          <Table
            head={["Product", "By", "Rating", "Comment", "Date", ""]}
            rows={data.items.map((r) => [
              <span className="line-clamp-1">{r.product}</span>, r.user, r.rating + " / 5", <span className="line-clamp-2">{r.comment || "-"}</span>, dateText(r.createdAt),
              <button className="btn-outline btn-sm !border-red-200 !text-red-600" onClick={() => remove(r)}><Trash2 className="h-3.5 w-3.5" /></button>,
            ])}
          />
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </Panel>
  );
}

// ---------------- Coupons ----------------
const EMPTY = { code: "", type: "percent", value: "10", minOrder: "0", maxDiscount: "0", expiresAt: "", description: "" };

function CouponForm({ coupon, onClose, onSaved }) {
  const toast = useToast();
  const [f, setF] = useState(coupon ? { ...EMPTY, ...coupon, value: String(coupon.value), minOrder: String(coupon.minOrder), maxDiscount: String(coupon.maxDiscount), expiresAt: coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : "" } : EMPTY);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const body = { code: f.code, type: f.type, value: Number(f.value), minOrder: Number(f.minOrder), maxDiscount: Number(f.maxDiscount), expiresAt: f.expiresAt || null, description: f.description, active: coupon ? coupon.active : true };
      if (coupon) await api.put("/admin/coupons/" + coupon._id, body);
      else await api.post("/admin/coupons", body);
      toast.success(coupon ? "Coupon updated" : "Coupon created");
      onSaved();
    } catch (err) { setError(err.message); }
  };

  return (
    <Modal title={coupon ? "Edit coupon" : "New coupon"} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div><label className="label">Code</label><input className="input uppercase" required value={f.code} onChange={set("code")} placeholder="EID25" /></div>
        <div><label className="label">Type</label><select className="input" value={f.type} onChange={set("type")}><option value="percent">Percent (%)</option><option value="fixed">Fixed amount (Rs.)</option></select></div>
        <div><label className="label">Value</label><input className="input" type="number" min="1" required value={f.value} onChange={set("value")} /></div>
        <div><label className="label">Minimum order (Rs.)</label><input className="input" type="number" min="0" value={f.minOrder} onChange={set("minOrder")} /></div>
        <div><label className="label">Max discount (Rs., 0 = no limit)</label><input className="input" type="number" min="0" value={f.maxDiscount} onChange={set("maxDiscount")} /></div>
        <div><label className="label">Expires on</label><input className="input" type="date" value={f.expiresAt} onChange={set("expiresAt")} /></div>
        <div className="sm:col-span-2"><label className="label">Description</label><input className="input" maxLength="120" value={f.description} onChange={set("description")} placeholder="Shown to customers" /></div>
        <div className="sm:col-span-2"><ErrorBox message={error} /></div>
        <div className="flex justify-end gap-2 sm:col-span-2"><button type="button" className="btn-outline" onClick={onClose}>Cancel</button><button className="btn-primary">Save coupon</button></div>
      </form>
    </Modal>
  );
}

export function CouponsTab() {
  const toast = useToast();
  const confirm = useConfirm();
  const { data, error, reload } = useList("/admin/coupons", {});
  const [modal, setModal] = useState(null); // "new" or a coupon

  const toggle = async (c) => {
    try { await api.put("/admin/coupons/" + c._id, { active: !c.active }); reload(); } catch (e) { toast.error(e.message); }
  };
  const remove = async (c) => {
    const ok = await confirm({ title: "Delete coupon " + c.code + "?", confirmText: "Yes, delete", danger: true });
    if (!ok) return;
    try { await api.del("/admin/coupons/" + c._id); toast.success("Coupon deleted"); reload(); } catch (e) { toast.error(e.message); }
  };

  return (
    <Panel title="Coupons" note="Customers enter these codes at checkout. The discount is applied inside the checkout transaction.">
      <button className="btn-primary btn-sm mb-4" onClick={() => setModal("new")}><Plus className="h-4 w-4" /> New coupon</button>
      <ErrorBox message={error} />
      {!data ? <Spinner /> : (
        <Table
          head={["Code", "Discount", "Min order", "Expires", "Used", "Status", ""]}
          rows={data.items.map((c) => {
            const expired = c.expiresAt && new Date(c.expiresAt) < new Date();
            return [
              <span className="font-mono font-bold text-brand-700">{c.code}</span>,
              c.type === "percent" ? c.value + "%" + (c.maxDiscount ? " (max " + money(c.maxDiscount) + ")" : "") : money(c.value),
              c.minOrder ? money(c.minOrder) : "-",
              c.expiresAt ? dateText(c.expiresAt) : "Never",
              c.usedCount,
              expired ? <span className="badge bg-slate-200 text-slate-600">Expired</span> : <button onClick={() => toggle(c)} className={"badge cursor-pointer " + (c.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600")}>{c.active ? "Active" : "Off"}</button>,
              <div className="flex justify-end gap-2">
                <button className="btn-outline btn-sm" onClick={() => setModal(c)}><Pencil className="h-3.5 w-3.5" /></button>
                <button className="btn-outline btn-sm !border-red-200 !text-red-600" onClick={() => remove(c)}><Trash2 className="h-3.5 w-3.5" /></button>
              </div>,
            ];
          })}
        />
      )}
      {modal && <CouponForm coupon={modal === "new" ? null : modal} onClose={() => setModal(null)} onSaved={() => { setModal(null); reload(); }} />}
    </Panel>
  );
}

// ---------------- Contact messages ----------------
export function MessagesTab() {
  const toast = useToast();
  const confirm = useConfirm();
  const [page, setPage] = useState(1);
  const { data, error, reload } = useList("/admin/messages", { page, limit: 8 });
  const [open, setOpen] = useState(null);

  const view = async (m) => {
    setOpen(m);
    if (!m.read) {
      try { await api.patch("/admin/messages/" + m._id + "/read"); reload(); } catch (e) { /* not important */ }
    }
  };
  const remove = async (m) => {
    const ok = await confirm({ title: "Delete this message?", confirmText: "Yes, delete", danger: true });
    if (!ok) return;
    try { await api.del("/admin/messages/" + m._id); setOpen(null); toast.success("Message deleted"); reload(); } catch (e) { toast.error(e.message); }
  };

  return (
    <Panel title={"Messages" + (data && data.unread ? " (" + data.unread + " new)" : "")} note="Sent from the Contact page.">
      <ErrorBox message={error} />
      {!data ? <Spinner /> : (
        <>
          <ul className="divide-y divide-slate-100">
            {data.items.length === 0 && <li className="py-8 text-center text-sm text-slate-400">No messages yet.</li>}
            {data.items.map((m) => (
              <li key={m._id}>
                <button onClick={() => view(m)} className="flex w-full items-center gap-3 px-2 py-3 text-left hover:bg-slate-50">
                  {m.read ? <MailOpen className="h-5 w-5 shrink-0 text-slate-300" /> : <Mail className="h-5 w-5 shrink-0 text-brand-600" />}
                  <span className="min-w-0 flex-1">
                    <span className={"block truncate text-sm " + (m.read ? "text-slate-600" : "font-semibold text-slate-900")}>{m.subject || "(no subject)"} <span className="font-normal text-slate-400">- {m.name}</span></span>
                    <span className="block truncate text-xs text-slate-400">{m.message}</span>
                  </span>
                  <span className="shrink-0 text-xs text-slate-400">{dateTimeText(m.createdAt)}</span>
                </button>
              </li>
            ))}
          </ul>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
      {open && (
        <Modal title={open.subject || "Message"} onClose={() => setOpen(null)} wide>
          <p className="text-sm text-slate-500">From <b className="text-slate-800">{open.name}</b> ({open.email}) on {dateTimeText(open.createdAt)}</p>
          <p className="mt-4 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm text-slate-700">{open.message}</p>
          <div className="mt-5 flex justify-end gap-2">
            <a className="btn-primary" href={"mailto:" + open.email + "?subject=Re: " + encodeURIComponent(open.subject || "Your message")}>Reply by email</a>
            <button className="btn-outline !border-red-200 !text-red-600" onClick={() => remove(open)}>Delete</button>
          </div>
        </Modal>
      )}
    </Panel>
  );
}
