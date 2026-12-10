import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { AlertTriangle, Boxes, Download, ClipboardList, Mail, PackageX, ShoppingBag, Star, Ticket, Users, Wallet } from "lucide-react";
import { api, getToken, qs } from "../api";
import Pagination from "../components/Pagination";
import { ErrorBox, Spinner, StatCard, StatusBadge } from "../components/Ui";
import { useToast } from "../context/ToastContext";
import { Panel, Table } from "../components/AdminParts";
import { CouponsTab, CustomersTab, MessagesTab, ProductsTab, ReviewsTab } from "./AdminModules";
import { dateTimeText, money, shortMoney } from "../utils";

const COLORS = ["#0F3D3E", "#D9B779", "#3F8582", "#A98243", "#74ADA9", "#6E532E"];
const NEXT = { pending: "confirmed", confirmed: "shipped", shipped: "delivered" };

function Overview() {
  const [d, setD] = useState({});
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    const calls = {
      summary: "/admin/summary",
      monthly: "/admin/reports/monthly-sales",
      category: "/admin/reports/sales-by-category",
      top: "/admin/reports/top-products",
      rated: "/admin/reports/top-rated",
      low: "/admin/reports/low-stock",
    };
    Object.entries(calls).forEach(([key, path]) =>
      api.get(path).then((res) => setD((old) => ({ ...old, [key]: res }))).catch((e) => setErrors((old) => [...old, e.message]))
    );
  }, []);

  const s = d.summary;
  return (
    <div className="space-y-6">
      <ErrorBox message={errors[0]} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard icon={Wallet} label="Revenue" value={s ? shortMoney(s.revenue) : "..."} tone="green" />
        <StatCard icon={ShoppingBag} label="Orders" value={s ? s.orders.toLocaleString() : "..."} />
        <StatCard icon={Boxes} label="Products" value={s ? s.products.toLocaleString() : "..."} tone="slate" />
        <StatCard icon={Users} label="Users" value={s ? s.users.toLocaleString() : "..."} tone="amber" />
        <StatCard icon={AlertTriangle} label="Low stock" value={s ? s.lowStock : "..."} tone="amber" />
        <StatCard icon={PackageX} label="Out of stock" value={s ? s.outOfStock : "..."} tone="red" />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Monthly sales" note="Report 2: aggregation with $group and $dateToString" className="lg:col-span-2">
          {!d.monthly ? <Spinner /> : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={d.monthly.items}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                  <YAxis tickFormatter={shortMoney} tick={{ fontSize: 12 }} width={50} />
                  <Tooltip formatter={(v) => money(v)} />
                  <Bar dataKey="revenue" name="Revenue" fill="#0F3D3E" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </Panel>

        <Panel title="Sales by category" note="Report 3: $unwind + $lookup + $group">
          {!d.category ? <Spinner /> : (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={d.category.items} dataKey="revenue" nameKey="category" innerRadius={55} outerRadius={90} paddingAngle={2}>
                    {d.category.items.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip formatter={(v) => money(v)} />
                </PieChart>
              </ResponsiveContainer>
              <div className="-mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-xs text-slate-600">
                {d.category.items.map((c, i) => (
                  <span key={c.category} className="inline-flex items-center gap-1">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ background: COLORS[i % COLORS.length] }} /> {c.category}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Top 10 selling products" note="Report 1: units sold and revenue">
          {!d.top ? <Spinner /> : <Table head={["Product", "Units", "Revenue"]} rows={d.top.items.map((r) => [r.title, r.units.toLocaleString(), money(r.revenue)])} />}
        </Panel>
        <Panel title="Best rated products" note="Report 5: average rating, at least 3 reviews">
          {!d.rated ? <Spinner /> : <Table head={["Product", "Rating", "Reviews"]} rows={d.rated.items.map((r) => [r.title, r.rating.toFixed(2) + " / 5", r.reviews])} />}
        </Panel>
      </div>

      <Panel title="Low stock products" note="Report 4: stock is 5 or less (these also raise an alert through the trigger)">
        {!d.low ? <Spinner /> : <Table head={["Product", "Category", "Stock"]} rows={d.low.items.map((r) => [r.title, r.category, <span className={"badge " + (r.stock === 0 ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-800")}>{r.stock}</span>])} />}
      </Panel>
    </div>
  );
}

function OrdersTab() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const load = () =>
    api.get("/admin/orders" + qs({ page, status, limit: 10 })).then(setData).catch((e) => setError(e.message));
  useEffect(() => { setData(null); load(); }, [page, status]);

  // the file needs the login token, so it is downloaded with fetch and saved from memory
  const exportCsv = async () => {
    try {
      const res = await fetch("/api/admin/export/orders.csv", { headers: { Authorization: "Bearer " + getToken() } });
      if (!res.ok) throw new Error("Export failed");
      const url = URL.createObjectURL(await res.blob());
      const a = document.createElement("a");
      a.href = url;
      a.download = "elvora-orders.csv";
      a.click();
      URL.revokeObjectURL(url);
      toast.success("Orders file downloaded");
    } catch (e) {
      toast.error(e.message);
    }
  };

  const change = async (order, next) => {
    try {
      await api.patch("/admin/orders/" + order._id + "/status", { status: next });
      toast.success(next === "cancelled" ? "Order cancelled and stock restored" : "Order marked as " + next);
      load();
    } catch (e) {
      toast.error(e.message);
    }
  };

  return (
    <Panel title="Order management" note="Cancelling runs the cancelOrder procedure (transaction with rollback).">
      <button className="btn-outline btn-sm mb-4" onClick={exportCsv}><Download className="h-4 w-4" /> Export orders (CSV)</button>
      <div className="mb-4 flex flex-wrap gap-2">
        {["", "pending", "confirmed", "shipped", "delivered", "cancelled"].map((s) => (
          <button key={s || "all"} onClick={() => { setPage(1); setStatus(s); }} className={(status === s ? "btn-primary" : "btn-outline") + " btn-sm capitalize"}>
            {s || "All"}
          </button>
        ))}
      </div>
      <ErrorBox message={error} />
      {!data ? <Spinner /> : (
        <>
          <Table
            head={["Order", "Customer", "Date", "Total", "Status", "Actions"]}
            rows={data.items.map((o) => [
              <span className="font-mono text-xs">{o._id.slice(-8).toUpperCase()}</span>,
              o.customer ? o.customer.name : "-",
              dateTimeText(o.createdAt),
              money(o.total),
              <StatusBadge status={o.status} />,
              <div className="flex gap-2">
                {NEXT[o.status] && <button className="btn-outline btn-sm" onClick={() => change(o, NEXT[o.status])}>Mark {NEXT[o.status]}</button>}
                {["pending", "confirmed"].includes(o.status) && <button className="btn-outline btn-sm !border-red-200 !text-red-600" onClick={() => change(o, "cancelled")}>Cancel</button>}
              </div>,
            ])}
          />
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
    </Panel>
  );
}

function ActivityTab() {
  const [d, setD] = useState({});
  useEffect(() => {
    ["alerts", "stock-audit", "inventory-log"].forEach((k) =>
      api.get("/admin/" + k).then((res) => setD((old) => ({ ...old, [k]: res.items }))).catch(() => setD((old) => ({ ...old, [k]: [] })))
    );
  }, []);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Panel title="Alerts (trigger)" note="Written by the Change Stream trigger when stock reaches 5 or less.">
        {!d.alerts ? <Spinner /> : (
          <ul className="space-y-2">
            {d.alerts.length === 0 && <li className="text-sm text-slate-400">No alerts yet.</li>}
            {d.alerts.map((a) => (
              <li key={a._id} className="flex items-start gap-2 rounded-lg bg-amber-50 p-3 text-sm">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div><div className="text-slate-800">{a.message}</div><div className="text-xs text-slate-400">{dateTimeText(a.createdAt)}</div></div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Stock audit (trigger)" note="Every stock change, with the value before and after.">
        {!d["stock-audit"] ? <Spinner /> : (
          <Table head={["Product", "Before", "After"]} rows={d["stock-audit"].map((r) => [<span className="line-clamp-1">{r.title}</span>, r.before ?? "-", r.after])} empty="No changes yet." />
        )}
      </Panel>

      <Panel title="Inventory log (procedures)" note="Written inside the checkout, cancel and restock transactions.">
        {!d["inventory-log"] ? <Spinner /> : (
          <Table head={["Product", "Change", "Reason"]} rows={d["inventory-log"].map((r) => [<span className="line-clamp-1">{r.title}</span>, <span className={r.change < 0 ? "text-red-600" : "text-emerald-600"}>{r.change > 0 ? "+" : ""}{r.change}</span>, <span className="capitalize">{r.reason.replace("_", " ")}</span>])} empty="No entries yet." />
        )}
      </Panel>
    </div>
  );
}

const TABS = [
  ["overview", "Overview", ClipboardList],
  ["orders", "Orders", ShoppingBag],
  ["products", "Products", Boxes],
  ["customers", "Customers", Users],
  ["reviews", "Reviews", Star],
  ["coupons", "Coupons", Ticket],
  ["messages", "Messages", Mail],
  ["activity", "Triggers and logs", AlertTriangle],
];

export default function Admin() {
  const [tab, setTab] = useState("overview");
  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl">Admin dashboard</h1>
      <p className="mb-5 text-sm text-slate-500">Reports come straight from MongoDB aggregation pipelines.</p>
      <div className="mb-6 flex gap-2 overflow-x-auto border-b border-slate-200">
        {TABS.map(([key, label, Icon]) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            className={"-mb-px inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-semibold " + (tab === key ? "border-brand-600 text-brand-700" : "border-transparent text-slate-500 hover:text-slate-800")}
          >
            <Icon className="h-4 w-4" /> {label}
          </button>
        ))}
      </div>
      {tab === "overview" && <Overview />}
      {tab === "orders" && <OrdersTab />}
      {tab === "products" && <ProductsTab />}
      {tab === "customers" && <CustomersTab />}
      {tab === "reviews" && <ReviewsTab />}
      {tab === "coupons" && <CouponsTab />}
      {tab === "messages" && <MessagesTab />}
      {tab === "activity" && <ActivityTab />}
    </div>
  );
}
