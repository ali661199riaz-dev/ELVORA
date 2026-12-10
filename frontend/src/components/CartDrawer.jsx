import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import ProductImage from "./ProductImage";
import { useCart } from "../context/CartContext";
import { useUi } from "../context/UiContext";
import { money, optionText } from "../utils";

// Slides in from the right whenever something is added to the cart
export default function CartDrawer() {
  const { cartOpen, setCartOpen } = useUi();
  const { cart, setQty, remove, busy } = useCart();
  const navigate = useNavigate();

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e) => e.key === "Escape" && setCartOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [cartOpen, setCartOpen]);

  if (!cartOpen) return null;
  const go = (path) => {
    setCartOpen(false);
    navigate(path);
  };

  return (
    <div className="fixed inset-0 z-[95]">
      <div className="anim-fade absolute inset-0 bg-slate-900/50" onClick={() => setCartOpen(false)} />
      <aside className="anim-drawer absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <h2 className="flex items-center gap-2 text-lg">
            <ShoppingBag className="h-5 w-5 text-brand-600" /> Your cart ({cart.count})
          </h2>
          <button onClick={() => setCartOpen(false)} className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100" aria-label="Close cart">
            <X className="h-5 w-5" />
          </button>
        </div>

        {cart.items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="text-6xl">🛒</div>
            <h3 className="mt-3 text-lg">Your cart is empty</h3>
            <p className="mt-1 text-sm text-slate-500">Add something you like and it will show up here.</p>
            <button className="btn-primary mt-5" onClick={() => go("/products")}>Start shopping</button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-slate-100 overflow-y-auto px-5">
              {cart.items.map((i) => (
                <li key={i.productId} className="flex gap-3 py-4">
                  <Link to={"/product/" + i.productId} onClick={() => setCartOpen(false)} className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                    <ProductImage product={{ _id: i.productId, title: i.title, category: i.category, images: i.images }} />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div className="flex justify-between gap-2">
                      <span className="line-clamp-2 text-sm font-semibold text-slate-900">{i.title}</span>
                      {optionText(i.options) && <span className="block text-xs font-normal text-slate-500">{optionText(i.options)}</span>}
                      <button className="text-slate-400 hover:text-red-600" disabled={busy} onClick={() => remove(i.productId)} aria-label="Remove">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-slate-300">
                        <button className="p-1.5 hover:bg-slate-100" disabled={busy} onClick={() => setQty(i.productId, i.qty - 1)}><Minus className="h-3.5 w-3.5" /></button>
                        <span className="w-8 text-center text-sm font-semibold">{i.qty}</span>
                        <button className="p-1.5 hover:bg-slate-100" disabled={busy || i.qty >= i.stock} onClick={() => setQty(i.productId, i.qty + 1)}><Plus className="h-3.5 w-3.5" /></button>
                      </div>
                      <span className="text-sm font-bold text-slate-900">{money(i.lineTotal)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-slate-200 p-5">
              <div className="mb-1 flex justify-between text-sm text-slate-500"><span>Delivery</span><span className="font-medium text-emerald-600">Free</span></div>
              <div className="mb-4 flex justify-between text-lg font-bold text-slate-900"><span>Subtotal</span><span>{money(cart.total)}</span></div>
              <button className="btn-primary w-full" onClick={() => go("/checkout")}>Checkout</button>
              <button className="btn-outline mt-2 w-full" onClick={() => go("/cart")}>View full cart</button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
