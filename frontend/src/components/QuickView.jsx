import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Minus, Plus, ShoppingCart, Store, X } from "lucide-react";
import ProductImage from "./ProductImage";
import Stars from "./Stars";
import WishlistButton from "./WishlistButton";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useUi } from "../context/UiContext";
import { money, needsSize } from "../utils";

// A pop-up window with the main product details (opened with the eye button on a product card)
export default function QuickView() {
  const { quickView: p, setQuickView } = useUi();
  const { user } = useAuth();
  const { add, busy } = useCart();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  if (!p) return null;

  const close = () => {
    setQuickView(null);
    setQty(1);
  };
  const outOfStock = p.stock < 1;
  const onAdd = async () => {
    if (!user) {
      close();
      return navigate("/login", { state: { from: "/product/" + p._id } });
    }
    if (needsSize(p)) {
      close();
      return navigate("/product/" + p._id);
    }
    if (await add(p._id, qty)) close();
  };

  return (
    <div className="anim-fade fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/60 p-4" onMouseDown={close}>
      <div className="anim-pop relative grid max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl md:grid-cols-2" onMouseDown={(e) => e.stopPropagation()}>
        <button onClick={close} className="absolute right-3 top-3 z-10 rounded-full bg-white p-1.5 shadow hover:bg-slate-100" aria-label="Close">
          <X className="h-5 w-5" />
        </button>
        <div className="aspect-square bg-slate-100 md:aspect-auto md:min-h-[360px]">
          <ProductImage product={p} large />
        </div>
        <div className="flex flex-col p-6">
          <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">{p.brand || p.category}</span>
          <h3 className="mt-1 text-xl leading-snug">{p.title}</h3>
          <div className="mt-2"><Stars rating={p.rating} count={p.reviewCount} /></div>
          {p.sellerName && (
            <Link to={"/products?seller=" + p.sellerId} onClick={close} className="mt-2 flex w-fit items-center gap-1.5 text-sm text-slate-500 hover:text-brand-700 hover:underline">
              <Store className="h-4 w-4 text-brand-600" /> Sold by <span className="font-semibold text-slate-700">{p.sellerName}</span>
            </Link>
          )}
          <div className="mt-4 flex items-end gap-3">
            <span className="text-3xl font-extrabold">{money(p.finalPrice)}</span>
            {p.discount > 0 && <span className="pb-1 text-slate-400 line-through">{money(p.price)}</span>}
          </div>
          <p className="mt-3 text-sm text-slate-500">
            {outOfStock ? "Currently out of stock." : p.stock <= 5 ? "Hurry, only " + p.stock + " left in stock." : "In stock and ready to ship."}
          </p>

          {(!user || user.role === "customer") && (
            <div className="mt-5 flex items-center gap-3">
              <div className="flex items-center rounded-lg border border-slate-300">
                <button className="p-2.5 hover:bg-slate-100" disabled={qty <= 1} onClick={() => setQty(qty - 1)}><Minus className="h-4 w-4" /></button>
                <span className="w-9 text-center text-sm font-semibold">{qty}</span>
                <button className="p-2.5 hover:bg-slate-100" disabled={qty >= p.stock} onClick={() => setQty(qty + 1)}><Plus className="h-4 w-4" /></button>
              </div>
              <button className="btn-primary flex-1" disabled={outOfStock || busy} onClick={onAdd}>
                <ShoppingCart className="h-4 w-4" /> {needsSize(p) ? "Choose size" : "Add to cart"}
              </button>
              <WishlistButton productId={p._id} className="!border !border-slate-200" />
            </div>
          )}
          <Link to={"/product/" + p._id} onClick={close} className="mt-auto pt-5 text-sm font-semibold text-brand-600 hover:text-brand-700">
            View full details &rarr;
          </Link>
        </div>
      </div>
    </div>
  );
}
