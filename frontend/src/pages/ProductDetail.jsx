import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { BadgeCheck, Banknote, MapPin, MessageCircleQuestion, Minus, Plus, RotateCcw, ShieldCheck, ShoppingCart, Star, Store, Truck } from "lucide-react";
import { api } from "../api";
import ProductImage from "../components/ProductImage";
import Stars from "../components/Stars";
import { ProductGrid } from "../components/ProductCard";
import { ErrorBox, Spinner } from "../components/Ui";
import WishlistButton from "../components/WishlistButton";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { useToast } from "../context/ToastContext";
import { dateText, deliveryWindow, money, productPhotos } from "../utils";

function Reviews({ productId, onChanged }) {
  const { user } = useAuth();
  const toast = useToast();
  const [reviews, setReviews] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () => api.get("/products/" + productId + "/reviews").then((d) => setReviews(d.items));
  useEffect(() => {
    setReviews(null);
    load().catch(() => setReviews([]));
  }, [productId]);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/products/" + productId + "/reviews", { rating, comment });
      toast.success("Thank you for your review!");
      setComment("");
      await load();
      onChanged();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-12">
      <h2 className="mb-4 text-xl">Customer reviews</h2>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {!reviews && <Spinner />}
          {reviews && reviews.length === 0 && <div className="card p-6 text-sm text-slate-500">No reviews yet. Be the first to review this product.</div>}
          {(reviews || []).map((r) => (
            <div key={r.id} className="card p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-bold text-brand-700">
                    {r.userName.charAt(0)}
                  </span>
                  <span className="text-sm font-semibold text-slate-800">{r.userName}</span>
                </div>
                <span className="text-xs text-slate-400">{dateText(r.createdAt)}</span>
              </div>
              <div className="mt-2"><Stars rating={r.rating} /></div>
              {r.comment && <p className="mt-1 text-sm text-slate-600">{r.comment}</p>}
            </div>
          ))}
        </div>

        <div className="card h-fit p-5">
          <h3 className="mb-3 text-base">Write a review</h3>
          {user && user.role === "customer" ? (
            <form onSubmit={submit} className="space-y-3">
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button type="button" key={n} onClick={() => setRating(n)} aria-label={n + " stars"}>
                    <Star className={"h-7 w-7 " + (n <= rating ? "fill-accent-400 text-accent-400" : "fill-slate-200 text-slate-200")} />
                  </button>
                ))}
              </div>
              <textarea className="input" rows="3" maxLength="500" placeholder="Share your experience..." value={comment} onChange={(e) => setComment(e.target.value)} />
              <button className="btn-primary w-full" disabled={saving}>{saving ? "Saving..." : "Submit review"}</button>
              <p className="text-xs text-slate-400">You can review each product once.</p>
            </form>
          ) : (
            <p className="text-sm text-slate-500">
              {user ? "Only customer accounts can write reviews." : <>Please <Link to="/login" className="font-semibold text-brand-600">log in</Link> to write a review.</>}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

// Delivery, returns and warranty box (like big marketplaces show next to the price)
function DeliveryBox({ product, user }) {
  const city = (user && user.address && user.address.city) || "Lahore";
  const d = deliveryWindow(city);
  const warranty = product.attributes && product.attributes.warranty;
  const fresh = product.category === "Groceries";
  const rows = [
    [MapPin, "Deliver to " + city, user && user.address && user.address.city ? "From your saved address" : "Log in to use your own address"],
    [Truck, "Arrives " + d.from + " - " + d.to, d.fast ? "Free express delivery in Lahore" : "Free delivery all over Pakistan"],
    [Banknote, "Cash on delivery available", "Or pay with card, JazzCash or Easypaisa"],
    [RotateCcw, fresh ? "Fresh guarantee" : "7-day easy returns", fresh ? "Not happy with the quality? Get a refund at the door." : "Change of mind is fine if the item is unused and in its box."],
    [ShieldCheck, warranty ? String(warranty) : "100% original product", warranty ? "Keep your invoice for warranty claims" : "Sold by a verified ELVORA seller"],
  ];
  return (
    <div className="card divide-y divide-slate-100">
      {rows.map(([Icon, title, text]) => (
        <div key={title} className="flex gap-3 px-4 py-3">
          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-600" />
          <div>
            <div className="text-sm font-semibold text-slate-800">{title}</div>
            <div className="text-xs text-slate-500">{text}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Seller scorecard: rating across all of the seller's products
function SellerCard({ product }) {
  const s = product.seller;
  if (!s) return null;
  const years = Math.max(1, new Date().getFullYear() - new Date(s.since).getFullYear());
  return (
    <div className="card p-4">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-brand-50 text-brand-700"><Store className="h-5 w-5" /></span>
        <div className="min-w-0">
          <div className="text-xs text-slate-500">Sold by</div>
          <div className="flex items-center gap-1 truncate font-semibold text-slate-800">
            {product.sellerName} <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" aria-label="Verified seller" />
          </div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-slate-50 p-2">
          <div className="text-lg font-bold text-slate-900">{s.rating ? s.rating.toFixed(1) : "New"}</div>
          <div className="text-[11px] text-slate-500">Seller rating</div>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <div className="text-lg font-bold text-slate-900">{s.positive}%</div>
          <div className="text-[11px] text-slate-500">Positive reviews</div>
        </div>
        <div className="rounded-lg bg-slate-50 p-2">
          <div className="text-lg font-bold text-slate-900">{s.products}</div>
          <div className="text-[11px] text-slate-500">Products</div>
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500">
        {s.reviews.toLocaleString()} reviews · Selling on ELVORA for {years} {years === 1 ? "year" : "years"}{s.city ? " · Ships from " + s.city : ""}
      </p>
      <Link to={"/products?seller=" + s.id} className="btn-outline btn-sm mt-3 w-full">
        <Store className="h-4 w-4" /> Visit {product.sellerName}
      </Link>
    </div>
  );
}

// Choice chips for size / colour
function OptionPicker({ label, values, value, onChange, error }) {
  return (
    <div className="mt-5">
      <div className="mb-2 text-sm text-slate-600">
        {label}: <span className="font-semibold text-slate-900">{value || "Please choose"}</span>
      </div>
      <div className="flex flex-wrap gap-2">
        {values.map((v) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            aria-pressed={value === v}
            className={"min-w-[3rem] rounded-lg border px-3 py-2 text-sm font-medium transition " + (value === v ? "border-brand-600 bg-brand-600 text-white" : error ? "border-red-300 bg-white text-slate-700 hover:border-brand-400" : "border-slate-300 bg-white text-slate-700 hover:border-brand-400")}
          >
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}

// Customer questions, answered by the seller
function Questions({ product }) {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState(null);
  const [text, setText] = useState("");
  const [saving, setSaving] = useState(false);
  const [answers, setAnswers] = useState({});
  const isOwner = user && (user.role === "admin" || (user.role === "seller" && product.seller && String(product.seller.id) === String(user.id)));

  const load = () => api.get("/products/" + product._id + "/questions").then((d) => setItems(d.items));
  useEffect(() => {
    setItems(null);
    load().catch(() => setItems([]));
  }, [product._id]);

  const ask = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post("/products/" + product._id + "/questions", { question: text });
      toast.success("Question sent. The seller will answer soon.");
      setText("");
      await load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };
  const answer = async (id) => {
    try {
      await api.put("/products/questions/" + id + "/answer", { answer: answers[id] || "" });
      toast.success("Answer posted");
      await load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <section className="mt-12">
      <h2 className="mb-4 flex items-center gap-2 text-xl">
        <MessageCircleQuestion className="h-5 w-5 text-brand-600" /> Questions about this product {items && items.length > 0 && <span className="text-base font-normal text-slate-400">({items.length})</span>}
      </h2>
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-3">
          {!items && <Spinner />}
          {items && items.length === 0 && <div className="card p-6 text-sm text-slate-500">No questions yet. Ask the seller anything about this product.</div>}
          {(items || []).map((q) => (
            <div key={q.id} className="card p-4 text-sm">
              <div className="flex gap-2">
                <span className="badge h-fit bg-brand-50 text-brand-700">Q</span>
                <div className="flex-1">
                  <p className="font-medium text-slate-800">{q.question}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{q.userName} · {dateText(q.createdAt)}</p>
                </div>
              </div>
              {q.answer ? (
                <div className="mt-3 flex gap-2">
                  <span className="badge h-fit bg-accent-100 text-accent-800">A</span>
                  <div>
                    <p className="text-slate-700">{q.answer}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{product.sellerName} · {dateText(q.answeredAt)}</p>
                  </div>
                </div>
              ) : isOwner ? (
                <div className="mt-3 flex gap-2">
                  <input className="input" placeholder="Write your answer..." maxLength="500" value={answers[q.id] || ""} onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })} />
                  <button className="btn-primary shrink-0" onClick={() => answer(q.id)}>Answer</button>
                </div>
              ) : (
                <p className="mt-2 pl-8 text-xs italic text-slate-400">Waiting for the seller's answer</p>
              )}
            </div>
          ))}
        </div>
        <div className="card h-fit p-5">
          <h3 className="mb-3 text-base">Ask a question</h3>
          {user ? (
            <form onSubmit={ask} className="space-y-3">
              <textarea className="input" rows="3" minLength="5" maxLength="300" required placeholder="e.g. Is this available in a bigger size?" value={text} onChange={(e) => setText(e.target.value)} />
              <button className="btn-primary w-full" disabled={saving}>{saving ? "Sending..." : "Ask the seller"}</button>
              <p className="text-xs text-slate-400">Your first name is shown with your question.</p>
            </form>
          ) : (
            <p className="text-sm text-slate-500">Please <Link to="/login" className="font-semibold text-brand-600">log in</Link> to ask a question.</p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { add, busy } = useCart();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [sizeError, setSizeError] = useState(false);

  const load = () =>
    api
      .get("/products/" + id)
      .then((d) => {
        setData(d);
        setError("");
      })
      .catch((e) => setError(e.message));

  useEffect(() => {
    setData(null);
    setQty(1);
    setActive(0);
    setSize("");
    setColor("");
    setSizeError(false);
    load();
    // remember the last products this person looked at
    try {
      const old = JSON.parse(localStorage.getItem("elvora_recent") || "[]").filter((x) => x !== id);
      localStorage.setItem("elvora_recent", JSON.stringify([id, ...old].slice(0, 9)));
    } catch (e) {
      /* storage blocked */
    }
  }, [id]);

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <ErrorBox message={error} />
        <Link to="/products" className="btn-primary mt-4">Back to shop</Link>
      </div>
    );
  }
  if (!data) return <Spinner />;

  const p = data.product;
  const outOfStock = p.stock < 1;
  const needLogin = () => navigate("/login", { state: { from: "/product/" + p._id } });
  const addToCart = async (goToCart) => {
    if (!user) return needLogin();
    if (sizes.length && !size) {
      setSizeError(true);
      return;
    }
    const ok = await add(p._id, qty, { size: size || undefined, color: color || colors[0] });
    if (ok && goToCart) navigate("/cart");
  };
  const canBuy = !user || user.role === "customer";
  const { description, sizes: rawSizes, colors: rawColors, ...specs } = p.attributes || {};
  const sizes = Array.isArray(rawSizes) ? rawSizes : [];
  const colors = Array.isArray(rawColors) ? rawColors : [];
  const attributes = Object.entries(specs);
  const photos = productPhotos(p);
  const gallery = photos.length > 1 ? photos : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-5 text-sm text-slate-500">
        <Link to="/" className="hover:text-brand-600">Home</Link> /{" "}
        <Link to={"/products?category=" + p.category} className="hover:text-brand-600">{p.category}</Link> /{" "}
        <span className="text-slate-700">{p.title}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <div className="card group relative aspect-square overflow-hidden">
            <div className="h-full w-full transition duration-500 group-hover:scale-110">
              <ProductImage product={p} large index={active} />
            </div>
            <WishlistButton productId={p._id} className="absolute right-4 top-4 !h-11 !w-11" />
            {p.discount > 0 && <span className="badge absolute left-4 top-4 bg-accent-400 text-brand-700 shadow">-{p.discount}% OFF</span>}
          </div>
          {gallery.length > 0 && (
            <div className="mt-3 flex gap-3">
              {gallery.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActive(i)}
                  className={"h-20 w-20 overflow-hidden rounded-xl border-2 transition " + (i === active ? "border-brand-600" : "border-transparent opacity-70 hover:opacity-100")}
                >
                  <ProductImage product={p} index={i} />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-brand-600">{p.brand || p.category}</span>
          <h1 className="mt-1 text-3xl leading-tight">{p.title}</h1>
          <div className="mt-3 flex items-center gap-3">
            <Stars rating={p.rating} count={p.reviewCount} size="h-5 w-5" />
          </div>

          <div className="mt-5 flex items-end gap-3">
            <span className="text-4xl font-extrabold text-slate-900">{money(p.finalPrice)}</span>
            {p.discount > 0 && (
              <>
                <span className="pb-1 text-lg text-slate-400 line-through">{money(p.price)}</span>
                <span className="badge mb-1.5 bg-accent-400 text-brand-700">Save {p.discount}%</span>
              </>
            )}
          </div>

          <div className="mt-4">
            {outOfStock ? (
              <span className="badge bg-red-100 text-red-700">Out of stock</span>
            ) : p.stock <= 5 ? (
              <span className="badge bg-amber-100 text-amber-800">Only {p.stock} left in stock</span>
            ) : (
              <span className="badge bg-emerald-100 text-emerald-700">In stock</span>
            )}
          </div>

          {description && <p className="mt-4 text-sm leading-relaxed text-slate-600">{description}</p>}

          {colors.length > 0 && <OptionPicker label="Colour" values={colors} value={color || colors[0]} onChange={setColor} />}
          {sizes.length > 0 && (
            <>
              <OptionPicker label="Size" values={sizes} value={size} error={sizeError} onChange={(v) => { setSize(v); setSizeError(false); }} />
              {sizeError && <p className="mt-2 text-sm font-medium text-red-600">Please choose a size first.</p>}
            </>
          )}

          {canBuy && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                <button className="p-3 text-slate-600 hover:bg-slate-100" disabled={qty <= 1} onClick={() => setQty(qty - 1)}>
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">{qty}</span>
                <button className="p-3 text-slate-600 hover:bg-slate-100" disabled={qty >= p.stock} onClick={() => setQty(qty + 1)}>
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <button className="btn-primary" disabled={outOfStock || busy} onClick={() => addToCart(false)}>
                <ShoppingCart className="h-4 w-4" /> Add to cart
              </button>
              <button className="btn-dark" disabled={outOfStock || busy} onClick={() => addToCart(true)}>
                Buy now
              </button>
            </div>
          )}

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <DeliveryBox product={p} user={user} />
            <SellerCard product={p} />
          </div>

          {attributes.length > 0 && (
            <div className="card mt-6 overflow-hidden">
              <div className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800">Specifications</div>
              <dl className="divide-y divide-slate-100">
                {attributes.map(([k, v]) => (
                  <div key={k} className="grid grid-cols-3 px-4 py-2.5 text-sm">
                    <dt className="capitalize text-slate-500">{k.replace(/([A-Z])/g, " $1")}</dt>
                    <dd className="col-span-2 font-medium text-slate-800">{String(v)}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      </div>

      <Reviews productId={p._id} onChanged={load} />

      <Questions product={p} />

      {data.related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-xl">You may also like</h2>
          <ProductGrid items={data.related} />
        </section>
      )}
    </div>
  );
}
