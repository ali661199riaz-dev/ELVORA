import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, qs } from "../api";
import Pagination from "../components/Pagination";
import { EmptyState, ErrorBox, Spinner, StatusBadge } from "../components/Ui";
import { useToast } from "../context/ToastContext";
import { useConfirm } from "../context/ConfirmContext";
import { Check, FileText, Truck, ThumbsUp } from "lucide-react";
import { dateText, money, optionText, PAYMENT_LABEL } from "../utils";

const STEPS = [
  ["confirmed", "Confirmed", Check],
  ["shipped", "Shipped", Truck],
  ["delivered", "Delivered", ThumbsUp],
];

// Progress line for an order (not shown for cancelled orders)
function Tracking({ status }) {
  if (status === "cancelled") return <div className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700">This order was cancelled and the items went back to stock.</div>;
  const current = Math.max(0, STEPS.findIndex(([k]) => k === (status === "pending" ? "confirmed" : status)));
  return (
    <div className="mt-4 flex items-center">
      {STEPS.map(([key, label, Icon], i) => (
        <div key={key} className={"flex items-center " + (i < STEPS.length - 1 ? "flex-1" : "")}>
          <div className="flex flex-col items-center">
            <span className={"flex h-8 w-8 items-center justify-center rounded-full " + (i <= current ? "bg-brand-600 text-accent-300" : "bg-slate-200 text-slate-400")}>
              <Icon className="h-4 w-4" />
            </span>
            <span className={"mt-1 text-[11px] font-medium " + (i <= current ? "text-brand-700" : "text-slate-400")}>{label}</span>
          </div>
          {i < STEPS.length - 1 && <div className={"mx-2 mb-4 h-1 flex-1 rounded " + (i < current ? "bg-brand-600" : "bg-slate-200")} />}
        </div>
      ))}
    </div>
  );
}

export default function Orders() {
  const toast = useToast();
  const confirm = useConfirm();
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [cancelling, setCancelling] = useState("");

  const load = () =>
    api
      .get("/orders" + qs({ page, limit: 6 }))
      .then(setData)
      .catch((e) => setError(e.message));

  useEffect(() => {
    setData(null);
    load();
  }, [page]);

  const cancel = async (order) => {
    const ok = await confirm({
      title: "Cancel this order?",
      message: "The items will go back to stock. This can not be undone.",
      confirmText: "Yes, cancel order",
      cancelText: "Keep order",
      danger: true,
    });
    if (!ok) return;
    setCancelling(order._id);
    try {
      await api.post("/orders/" + order._id + "/cancel");
      toast.success("Order cancelled");
      await load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setCancelling("");
    }
  };

  if (error) return <div className="mx-auto max-w-3xl px-4 py-10"><ErrorBox message={error} /></div>;
  if (!data) return <Spinner />;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-2xl">My orders</h1>

      {data.items.length === 0 ? (
        <EmptyState icon="📦" title="No orders yet" text="When you place an order it will show up here.">
          <Link to="/products" className="btn-primary">Start shopping</Link>
        </EmptyState>
      ) : (
        <div className="space-y-4">
          {data.items.map((o) => (
            <div key={o._id} className="card overflow-hidden">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50 px-5 py-3">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-1 text-sm">
                  <div><div className="text-xs text-slate-400">Placed on</div><div className="font-medium">{dateText(o.createdAt)}</div></div>
                  <div><div className="text-xs text-slate-400">Total</div><div className="font-semibold">{money(o.total)}</div></div>
                  <div><div className="text-xs text-slate-400">Order</div><div className="font-mono text-xs">{o._id.slice(-8).toUpperCase()}</div></div>
                </div>
                <StatusBadge status={o.status} />
              </div>
              <div className="px-5 py-4">
                <ul className="divide-y divide-slate-100">
                  {o.items.map((i) => (
                    <li key={i.productId} className="flex items-center justify-between gap-3 py-2 text-sm">
                      <Link to={"/product/" + i.productId} className="text-slate-800 hover:text-brand-600">{i.title}</Link>
                      {optionText(i.options) && <span className="block text-xs font-normal text-slate-500">{optionText(i.options)}</span>}
                      <span className="shrink-0 text-slate-500">{i.qty} x {money(i.price)}</span>
                    </li>
                  ))}
                </ul>
                {o.couponCode && (
                  <div className="mt-2 text-xs font-medium text-emerald-600">Coupon {o.couponCode} saved you {money(o.discount)}</div>
                )}
                <Tracking status={o.status} />
                <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
                  <span>Ship to: {o.shippingAddress.street}, {o.shippingAddress.city} | {PAYMENT_LABEL[o.paymentMethod] || o.paymentMethod}</span>
                  <Link to={"/orders/" + o._id + "/invoice"} className="btn-outline btn-sm"><FileText className="h-3.5 w-3.5" /> Invoice</Link>
                  {["pending", "confirmed"].includes(o.status) && (
                    <button className="btn-outline btn-sm !border-red-200 !text-red-600 hover:!bg-red-50" disabled={cancelling === o._id} onClick={() => cancel(o)}>
                      {cancelling === o._id ? "Cancelling..." : "Cancel order"}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Pagination page={data.page} pages={data.pages} onChange={setPage} />
    </div>
  );
}
