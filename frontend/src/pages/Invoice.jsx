import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Printer } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { ErrorBox, Spinner } from "../components/Ui";
import { dateText, money, optionText, PAYMENT_LABEL } from "../utils";
import Logo from "../components/Logo";

// Printable invoice. "Print / Save as PDF" opens the browser print window.
export default function Invoice() {
  const { id } = useParams();
  const { user } = useAuth();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/orders/" + id).then((d) => setOrder(d.order)).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="mx-auto max-w-3xl px-4 py-10"><ErrorBox message={error} /></div>;
  if (!order) return <Spinner />;

  const subtotal = order.items.reduce((s, i) => s + i.qty * i.price, 0);
  const discount = order.discount || 0;
  const a = order.shippingAddress || {};

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="mb-4 flex items-center justify-between print:hidden">
        <Link to="/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600"><ArrowLeft className="h-4 w-4" /> My orders</Link>
        <button className="btn-primary" onClick={() => window.print()}><Printer className="h-4 w-4" /> Print / Save as PDF</button>
      </div>

      <div className="card p-8 print:border-0 print:shadow-none">
        <div className="flex items-start justify-between border-b border-slate-200 pb-6">
          <div>
            <Logo size="md" tagline />
            <div className="mt-3 text-xs text-slate-500">Online shop | University of Lahore ADBMS project</div>
          </div>
          <div className="text-right">
            <div className="text-xl font-bold uppercase tracking-wide text-slate-800">Invoice</div>
            <div className="font-mono text-sm text-slate-500">#{String(order._id).slice(-8).toUpperCase()}</div>
            <div className="text-xs text-slate-500">{dateText(order.createdAt)}</div>
          </div>
        </div>

        <div className="grid gap-6 py-6 text-sm sm:grid-cols-2">
          <div>
            <div className="mb-1 text-xs font-semibold uppercase text-slate-400">Billed to</div>
            <div className="font-medium text-slate-800">{user ? user.name : ""}</div>
            <div className="text-slate-600">{a.street}</div>
            <div className="text-slate-600">{a.city}, {a.country}</div>
          </div>
          <div>
            <div className="mb-1 text-xs font-semibold uppercase text-slate-400">Details</div>
            <div className="text-slate-600">Status: <span className="font-medium capitalize text-slate-800">{order.status}</span></div>
            <div className="text-slate-600">Payment: <span className="font-medium text-slate-800">{PAYMENT_LABEL[order.paymentMethod] || order.paymentMethod}</span></div>
          </div>
        </div>

        <table className="w-full text-sm">
          <thead>
            <tr className="border-y border-slate-200 bg-slate-50 text-left text-xs uppercase text-slate-500">
              <th className="px-3 py-2">Item</th><th className="px-3 py-2 text-right">Qty</th><th className="px-3 py-2 text-right">Price</th><th className="px-3 py-2 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {order.items.map((i) => (
              <tr key={i.productId}>
                <td className="px-3 py-2.5">{i.title}{optionText(i.options) && <span className="block text-xs font-normal text-slate-500">{optionText(i.options)}</span>}</td>
                <td className="px-3 py-2.5 text-right">{i.qty}</td>
                <td className="px-3 py-2.5 text-right">{money(i.price)}</td>
                <td className="px-3 py-2.5 text-right">{money(i.qty * i.price)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="ml-auto mt-4 w-full max-w-xs space-y-1 text-sm">
          <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{money(subtotal)}</span></div>
          {discount > 0 && (
            <div className="flex justify-between text-emerald-600"><span>Coupon {order.couponCode}</span><span>- {money(discount)}</span></div>
          )}
          <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold text-slate-900"><span>Total</span><span>{money(order.total)}</span></div>
        </div>

        <p className="mt-10 border-t border-slate-100 pt-4 text-center text-xs text-slate-400">Thank you for shopping with ELVORA. This is a computer generated invoice.</p>
      </div>
    </div>
  );
}
