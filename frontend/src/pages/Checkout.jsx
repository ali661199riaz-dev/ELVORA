import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { CheckCircle2, CreditCard, Smartphone, Tag, Wallet, X } from "lucide-react";
import { api } from "../api";
import { ErrorBox } from "../components/Ui";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { PAYMENT_LABEL, money, optionText } from "../utils";

const WALLETS = ["jazzcash", "easypaisa"];

export default function Checkout() {
  const { user } = useAuth();
  const { cart, refresh } = useCart();
  const navigate = useNavigate();
  const a = (user && user.address) || {};
  const [form, setForm] = useState({ street: a.street || "", city: a.city || "", country: a.country || "Pakistan" });
  const [payment, setPayment] = useState("cod");
  const [wallet, setWallet] = useState((user && user.phone) || ""); // demo only: never sent or saved
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);
  const [offers, setOffers] = useState([]);
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState(null); // { code, discount, total }
  const [couponError, setCouponError] = useState("");
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    api.get("/coupons/active").then((d) => setOffers(d.items)).catch(() => {});
  }, []);

  // the cart changed, so the coupon must be checked again
  useEffect(() => {
    setCoupon(null);
  }, [cart.total]);

  const applyCoupon = async (value) => {
    const c = (value || code).trim();
    if (!c) return;
    setCouponError("");
    setApplying(true);
    try {
      const d = await api.post("/coupons/validate", { code: c });
      setCoupon(d);
      setCode("");
    } catch (err) {
      setCoupon(null);
      setCouponError(err.message);
    } finally {
      setApplying(false);
    }
  };

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const placeOrder = async (e) => {
    e.preventDefault();
    setError("");
    if (WALLETS.includes(payment) && !/^03\d{2}-?\d{7}$/.test(wallet.trim())) {
      setError("Please enter your " + PAYMENT_LABEL[payment].replace(" (demo)", "") + " mobile number, like 0300-1234567");
      return;
    }
    setPlacing(true);
    try {
      const d = await api.post("/orders/checkout", { shippingAddress: form, paymentMethod: payment, couponCode: coupon ? coupon.code : undefined });
      setDone({ ...d.order, discount: d.discount, couponCode: d.couponCode });
      await refresh();
    } catch (err) {
      setError(err.message);
      refresh(); // stock may have changed
    } finally {
      setPlacing(false);
    }
  };

  if (done) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <div className="card relative overflow-hidden p-10 text-center">
          {Array.from({ length: 26 }).map((_, i) => (
            <span
              key={i}
              className="confetti"
              style={{
                left: (i * 37) % 100 + "%",
                background: ["#0F3D3E", "#D9B779", "#3F8582", "#C9A15A", "#74ADA9"][i % 5],
                animationDelay: (i % 9) * 0.12 + "s",
              }}
            />
          ))}
          <CheckCircle2 className="anim-pop mx-auto h-16 w-16 text-emerald-500" />
          <h1 className="mt-4 text-2xl">Thank you, your order is confirmed!</h1>
          <p className="mt-2 text-slate-500">Order number</p>
          <p className="font-mono text-sm font-semibold text-slate-800">{done._id}</p>
          <p className="mt-4 text-3xl font-extrabold text-slate-900">{money(done.total)}</p>
          {done.discount > 0 && <p className="mt-1 text-sm font-medium text-emerald-600">You saved {money(done.discount)} with {done.couponCode}</p>}
          <p className="mt-1 text-sm text-slate-500">{payment === "cod" ? "Pay when it arrives (cash on delivery)" : "Paid with " + PAYMENT_LABEL[payment] + " - no real money was charged"}</p>
          <div className="mt-8 flex justify-center gap-3">
            <Link to="/orders" className="btn-primary">View my orders</Link>
            <Link to="/products" className="btn-outline">Keep shopping</Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <h1 className="text-2xl">Your cart is empty</h1>
        <Link to="/products" className="btn-primary mt-6">Go shopping</Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl">Checkout</h1>
      <form onSubmit={placeOrder} className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card p-6">
            <h2 className="mb-4 text-lg">Shipping address</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Street address</label>
                <input className="input" required value={form.street} onChange={set("street")} placeholder="House 12, Street 4, Model Town" />
              </div>
              <div>
                <label className="label">City</label>
                <input className="input" required value={form.city} onChange={set("city")} placeholder="Lahore" />
              </div>
              <div>
                <label className="label">Country</label>
                <input className="input" required value={form.country} onChange={set("country")} />
              </div>
            </div>
          </section>

          <section className="card p-6">
            <h2 className="mb-4 text-lg">Payment method</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                ["cod", Wallet, "Cash on delivery", "Pay when you receive the order"],
                ["simulated", CreditCard, "Debit / credit card", "Demo payment, no real money"],
                ["jazzcash", Smartphone, "JazzCash", "Mobile wallet (demo)"],
                ["easypaisa", Smartphone, "Easypaisa", "Mobile wallet (demo)"],
              ].map(([value, Icon, title, text]) => (
                <label
                  key={value}
                  className={"flex cursor-pointer items-start gap-3 rounded-xl border-2 p-4 transition " + (payment === value ? "border-brand-600 bg-brand-50" : "border-slate-200 hover:border-slate-300")}
                >
                  <input type="radio" name="payment" className="mt-1" checked={payment === value} onChange={() => setPayment(value)} />
                  <Icon className="mt-0.5 h-5 w-5 text-brand-600" />
                  <span>
                    <span className="block text-sm font-semibold text-slate-900">{title}</span>
                    <span className="block text-xs text-slate-500">{text}</span>
                  </span>
                </label>
              ))}
            </div>
            {WALLETS.includes(payment) && (
              <div className="anim-slide-up mt-4 rounded-xl bg-slate-50 p-4">
                <label className="label">{PAYMENT_LABEL[payment].replace(" (demo)", "")} mobile number</label>
                <input className="input" inputMode="tel" placeholder="0300-1234567" value={wallet} onChange={(e) => setWallet(e.target.value)} />
                <p className="mt-2 text-xs text-slate-500">
                  Demo payment: no money is taken and the number is not saved. In a live store you would approve the payment in your {PAYMENT_LABEL[payment].replace(" (demo)", "")} app.
                </p>
              </div>
            )}
          </section>
        </div>

        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <h2 className="mb-4 text-lg">Your order</h2>
          <ul className="max-h-64 space-y-3 overflow-y-auto pr-1">
            {cart.items.map((i) => (
              <li key={i.productId} className="flex justify-between gap-3 text-sm">
                <span className="text-slate-700">{i.title} <span className="text-slate-400">x {i.qty}</span>{optionText(i.options) && <span className="block text-xs font-normal text-slate-500">{optionText(i.options)}</span>}</span>
                <span className="font-medium text-slate-900">{money(i.lineTotal)}</span>
              </li>
            ))}
          </ul>
          <div className="my-4 border-t border-slate-200" />

          {coupon ? (
            <div className="anim-pop mb-3 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">
              <span className="flex items-center gap-2"><Tag className="h-4 w-4" /> <b>{coupon.code}</b> applied</span>
              <button type="button" onClick={() => setCoupon(null)} aria-label="Remove coupon"><X className="h-4 w-4" /></button>
            </div>
          ) : (
            <div className="mb-3">
              <div className="flex gap-2">
                <input className="input uppercase" placeholder="Coupon code" value={code} onChange={(e) => setCode(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), applyCoupon())} />
                <button type="button" className="btn-dark" disabled={applying} onClick={() => applyCoupon()}>Apply</button>
              </div>
              {couponError && <p className="mt-1.5 text-xs text-red-600">{couponError}</p>}
              {offers.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {offers.slice(0, 3).map((o) => (
                    <button type="button" key={o.code} title={o.description} onClick={() => applyCoupon(o.code)} className="rounded-full border border-dashed border-brand-300 px-2.5 py-0.5 text-xs font-semibold text-brand-700 hover:bg-brand-50">
                      {o.code}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-between text-sm text-slate-600"><span>Subtotal</span><span>{money(cart.total)}</span></div>
          {coupon && <div className="mt-1 flex justify-between text-sm text-emerald-600"><span>Coupon discount</span><span>- {money(coupon.discount)}</span></div>}
          <div className="mt-1 flex justify-between text-sm text-slate-600"><span>Delivery</span><span className="font-medium text-emerald-600">Free</span></div>
          <div className="mt-2 flex justify-between text-lg font-bold text-slate-900"><span>Total</span><span>{money(coupon ? coupon.total : cart.total)}</span></div>
          <div className="mt-4"><ErrorBox message={error} /></div>
          <button className="btn-primary mt-4 w-full" disabled={placing}>{placing ? "Placing order..." : "Place order"}</button>
          <p className="mt-3 text-center text-xs text-slate-400">Stock is checked again when you place the order.</p>
        </aside>
      </form>
    </div>
  );
}
