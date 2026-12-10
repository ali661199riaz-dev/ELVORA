import { Link, useNavigate } from "react-router-dom";
import { Eye, ShoppingCart, Store } from "lucide-react";
import WishlistButton from "./WishlistButton";
import { useUi } from "../context/UiContext";
import ProductImage from "./ProductImage";
import Stars from "./Stars";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { money, needsSize, productPhotos } from "../utils";

export default function ProductCard({ product, index = 0 }) {
  const { user } = useAuth();
  const { add, busy } = useCart();
  const navigate = useNavigate();
  const ui = useUi();
  const outOfStock = product.stock < 1;
  const hasSecondPhoto = productPhotos(product).length > 1;

  const onAdd = (e) => {
    e.preventDefault();
    if (!user) return navigate("/login", { state: { from: "/product/" + product._id } });
    // clothing and shoes need a size first, so open the product page
    if (needsSize(product)) return navigate("/product/" + product._id);
    add(product._id, 1);
  };

  return (
    <Link
      to={"/product/" + product._id}
      style={{ animationDelay: Math.min(index, 11) * 60 + "ms" }}
      className="anim-slide-up lift group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:border-accent-300"
    >
      <div className="card-shine relative aspect-square overflow-hidden bg-slate-100">
        <div className="h-full w-full transition duration-700 ease-out group-hover:scale-105">
          <ProductImage product={product} />
        </div>
        {/* Second photo fades in on hover */}
        {hasSecondPhoto && (
          <div className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:scale-105 group-hover:opacity-100">
            <ProductImage product={product} index={1} />
          </div>
        )}
        {product.discount > 0 && !outOfStock && (
          <span className="badge absolute left-3 top-3 bg-accent-400 text-brand-700 shadow">-{product.discount}%</span>
        )}
        {outOfStock && (
          <span className="badge absolute left-3 top-3 bg-slate-900 text-white shadow">Out of stock</span>
        )}
        <div className="absolute right-3 top-3 flex flex-col gap-2">
          <WishlistButton productId={product._id} />
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              ui.setQuickView(product);
            }}
            aria-label="Quick view"
            className="flex h-9 w-9 translate-x-12 items-center justify-center rounded-full bg-white/95 text-slate-600 shadow transition duration-300 hover:scale-110 group-hover:translate-x-0"
          >
            <Eye className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <span className="text-xs font-medium uppercase tracking-wide text-slate-400">{product.brand || product.category}</span>
        <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-slate-900">{product.title}</h3>
        <Stars rating={product.rating} count={product.reviewCount} />
        {product.sellerName && (
          <span
            role="link"
            tabIndex={0}
            title={"Visit " + product.sellerName}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              navigate("/products?seller=" + product.sellerId);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                e.stopPropagation();
                navigate("/products?seller=" + product.sellerId);
              }
            }}
            className="flex w-fit max-w-full items-center gap-1 truncate rounded-md text-xs text-slate-500 transition hover:text-brand-700 hover:underline"
          >
            <Store className="h-3.5 w-3.5 shrink-0 text-brand-600" />
            <span className="truncate">{product.sellerName}</span>
          </span>
        )}

        <div className="mt-auto flex items-end justify-between pt-2">
          <div>
            <div className="text-lg font-bold text-slate-900">{money(product.finalPrice)}</div>
            {product.discount > 0 && <div className="text-xs text-slate-400 line-through">{money(product.price)}</div>}
            {!outOfStock && product.stock <= 5 && <div className="text-xs font-medium text-red-600">Only {product.stock} left</div>}
          </div>
          <button
            onClick={onAdd}
            disabled={outOfStock || busy}
            aria-label="Add to cart"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 text-white shadow transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ShoppingCart className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Link>
  );
}

export function ProductGrid({ items, loading, count = 8 }) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: count }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="shimmer aspect-square" />
            <div className="space-y-2 p-4">
              <div className="h-3 w-1/3 rounded bg-slate-200" />
              <div className="h-4 w-4/5 rounded bg-slate-200" />
              <div className="h-5 w-1/2 rounded bg-slate-200" />
            </div>
          </div>
        ))}
      </div>
    );
  }
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {items.map((p, i) => (
        <ProductCard key={p._id} product={p} index={i} />
      ))}
    </div>
  );
}
