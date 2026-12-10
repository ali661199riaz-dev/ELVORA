import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, Trash2 } from "lucide-react";
import ProductImage from "../components/ProductImage";
import { EmptyState } from "../components/Ui";
import { useCart } from "../context/CartContext";
import { money, optionText } from "../utils";

export default function Cart() {
  const { cart, setQty, remove, busy } = useCart();
  const navigate = useNavigate();

  if (cart.items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <EmptyState icon="🛒" title="Your cart is empty" text="Looks like you have not added anything yet.">
          <Link to="/products" className="btn-primary">Start shopping</Link>
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl">Shopping cart ({cart.count} items)</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {cart.items.map((i) => (
            <div key={i.productId} className="card flex gap-4 p-4">
              <Link to={"/product/" + i.productId} className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                <ProductImage product={{ title: i.title, category: i.category, images: i.images }} />
              </Link>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between gap-3">
                  <div>
                    <Link to={"/product/" + i.productId} className="font-semibold text-slate-900 hover:text-brand-600">{i.title}</Link>
                    {optionText(i.options) && <span className="block text-xs font-normal text-slate-500">{optionText(i.options)}</span>}
                    <div className="mt-0.5 text-sm text-slate-500">
                      {money(i.finalPrice)} each
                      {i.discount > 0 && <span className="ml-2 text-xs text-slate-400 line-through">{money(i.price)}</span>}
                    </div>
                  </div>
                  <div className="text-right text-lg font-bold text-slate-900">{money(i.lineTotal)}</div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center rounded-lg border border-slate-300">
                    <button className="p-2 hover:bg-slate-100" disabled={busy} onClick={() => setQty(i.productId, i.qty - 1)}>
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-9 text-center text-sm font-semibold">{i.qty}</span>
                    <button className="p-2 hover:bg-slate-100" disabled={busy || i.qty >= i.stock} onClick={() => setQty(i.productId, i.qty + 1)}>
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <button className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-700" disabled={busy} onClick={() => remove(i.productId)}>
                    <Trash2 className="h-4 w-4" /> Remove
                  </button>
                </div>
                {i.stock <= 5 && <div className="mt-1 text-xs font-medium text-red-600">Only {i.stock} left in stock</div>}
              </div>
            </div>
          ))}
        </div>

        <aside className="card h-fit p-6 lg:sticky lg:top-24">
          <h2 className="mb-4 text-lg">Order summary</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between text-slate-600"><span>Items ({cart.count})</span><span>{money(cart.total)}</span></div>
            <div className="flex justify-between text-slate-600"><span>Delivery</span><span className="font-medium text-emerald-600">Free</span></div>
          </div>
          <div className="my-4 border-t border-slate-200" />
          <div className="flex items-center justify-between text-lg font-bold text-slate-900">
            <span>Total</span><span>{money(cart.total)}</span>
          </div>
          <button className="btn-primary mt-5 w-full" onClick={() => navigate("/checkout")}>Proceed to checkout</button>
          <Link to="/products" className="btn-outline mt-2 w-full">Continue shopping</Link>
        </aside>
      </div>
    </div>
  );
}
