import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeCheck, ChevronDown, Headphones, PackageCheck, RotateCcw, ShieldCheck, Smartphone, Store, Timer, Truck } from "lucide-react";
import { api } from "../api";
import { ProductGrid } from "../components/ProductCard";
import Reveal from "../components/Reveal";
import AutoVideo from "../components/AutoVideo";
import CountUp from "../components/CountUp";
import { useToast } from "../context/ToastContext";
import { CATEGORY_THEME } from "../utils";

// Short looping videos for each category (public/videos, free Mixkit licence)
const CATEGORY_VIDEO = {
  Electronics: "/videos/electronics.mp4",
  Clothing: "/videos/clothing.mp4",
  Home: "/videos/home.mp4",
  Books: "/videos/books.mp4",
  Beauty: "/videos/beauty-products.mp4",
  Accessories: "/videos/accessories.mp4",
  Sports: "/videos/sports.mp4",
  Groceries: "/videos/groceries.mp4",
  Furniture: "/videos/furniture.mp4",
};

function Section({ title, subtitle, to, children }) {
  return (
    <Reveal className="mx-auto max-w-7xl px-4 pt-14">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <h2 className="text-2xl">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
        </div>
        {to && (
          <Link to={to} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
            View all <ArrowRight className="h-4 w-4" />
          </Link>
        )}
      </div>
      {children}
    </Reveal>
  );
}

// Hero background: real video (public/videos/hero-store.mp4) over a photo, with a brand-colour overlay
function HeroMedia() {
  return (
    <div className="absolute inset-0">
      <img src="/images/hero-store.jpg" alt="" className="kenburns absolute inset-0 h-full w-full object-cover" />
      <AutoVideo src="/videos/hero-store.mp4" poster="/images/hero-store.jpg" className="anim-zoom-in absolute inset-0 h-full w-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-r from-brand-950/95 via-brand-900/75 to-brand-700/30" />
      <div className="absolute inset-0 bg-gradient-to-t from-brand-950/60 via-transparent to-transparent" />
    </div>
  );
}

// Category picture with its video playing on hover
function CategoryMedia({ name, hover = true }) {
  return (
    <>
      <img
        src={"/images/categories/" + name + ".jpg"}
        alt=""
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
      />
      {CATEGORY_VIDEO[name] && (
        <AutoVideo
          src={CATEGORY_VIDEO[name]}
          hover={hover}
          className={"absolute inset-0 h-full w-full object-cover transition duration-500 " + (hover ? "opacity-0 group-hover:opacity-100" : "")}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/5" />
    </>
  );
}

function useCountdown() {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    const tick = () => {
      const end = new Date();
      end.setHours(23, 59, 59, 999);
      setLeft(Math.max(0, end - Date.now()));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const pad = (n) => String(Math.floor(n)).padStart(2, "0");
  return { h: pad(left / 3.6e6), m: pad((left % 3.6e6) / 6e4), s: pad((left % 6e4) / 1e3) };
}

function FlashSale({ items, loading }) {
  const { h, m, s } = useCountdown();
  return (
    <Reveal className="mx-auto max-w-7xl px-4 pt-14">
      <div className="overflow-hidden rounded-3xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-500 p-6 shadow-lg ring-1 ring-accent-400/30 md:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 text-white">
          <div>
            <div className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em] text-accent-300">
              <Timer className="h-4 w-4" /> Flash sale
            </div>
            <h2 className="mt-1 text-3xl font-extrabold !text-white">Today's hot deals</h2>
          </div>
          <div className="flex items-center gap-2">
            {[["Hours", h], ["Mins", m], ["Secs", s]].map(([label, value]) => (
              <div key={label} className="w-16 rounded-xl border border-accent-400/30 bg-white/10 py-2 text-center backdrop-blur">
                <div className="text-2xl font-extrabold tabular-nums text-accent-200">{value}</div>
                <div className="text-[10px] uppercase tracking-wide text-white/80">{label}</div>
              </div>
            ))}
          </div>
        </div>
        <ProductGrid items={items} loading={loading} count={4} />
        <div className="mt-5 text-center">
          <Link to="/products?sort=discount" className="btn-gold">
            See all discounts <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </Reveal>
  );
}

function PromoBanners() {
  const banners = [
    ["Electronics", "Latest gadgets", "Phones, earbuds, watches and laptops from trusted sellers", "/videos/promo-tech.mp4"],
    ["Clothing", "Fresh fashion", "Everyday style for the whole family, new arrivals every week", "/videos/promo-fashion.mp4"],
  ];
  return (
    <div className="mx-auto grid max-w-7xl gap-5 px-4 pt-14 md:grid-cols-2">
      {banners.map(([cat, title, text, video], i) => (
        <Reveal key={cat} delay={i * 120} variant={i === 0 ? "left" : "up"}>
          <Link
            to={"/products?category=" + cat}
            className="lift group relative flex h-72 items-end overflow-hidden rounded-3xl p-7 text-white shadow-sm"
            style={{ background: "linear-gradient(135deg, " + CATEGORY_THEME[cat].from + ", " + CATEGORY_THEME[cat].to + ")" }}
          >
            <AutoVideo src={video} poster={"/images/categories/" + cat + ".jpg"} className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-900/40 to-transparent" />
            <div className="relative">
              <span className="badge mb-3 bg-accent-400 text-brand-800">{cat}</span>
              <h3 className="font-display text-3xl !text-white drop-shadow">{title}</h3>
              <p className="mt-1 max-w-sm text-sm text-white/90">{text}</p>
              <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-white/15 px-4 py-2 text-sm font-semibold backdrop-blur transition group-hover:bg-accent-400 group-hover:text-brand-800">
                Shop {cat} <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </span>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

// "How ELVORA works": three steps, each with its own short video
function HowItWorks() {
  const steps = [
    [Smartphone, "Browse and choose", "Search thousands of products, compare prices and read real reviews.", "/videos/step-browse.mp4"],
    [PackageCheck, "Seller packs it", "Your order is confirmed instantly and the seller packs it with care.", "/videos/step-pack.mp4"],
    [Truck, "Delivered to your door", "Track every step and pay cash on delivery if you like.", "/videos/step-deliver.mp4"],
  ];
  return (
    <section className="mx-auto max-w-7xl px-4 pt-16">
      <Reveal className="mx-auto max-w-2xl text-center">
        <span className="text-xs font-semibold uppercase tracking-[0.25em] text-accent-600">How it works</span>
        <h2 className="mt-2 text-3xl">From click to doorstep in three steps</h2>
      </Reveal>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {steps.map(([Icon, title, text, video], i) => (
          <Reveal key={title} delay={i * 150}>
            <div className="lift group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
              <div className="relative aspect-video overflow-hidden bg-brand-800">
                <AutoVideo src={video} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-950/70 to-transparent" />
                <span className="absolute left-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-accent-400 font-display text-lg text-brand-800 shadow">{i + 1}</span>
              </div>
              <div className="flex gap-4 p-5">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-accent-300">
                  <Icon className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="text-base">{title}</h3>
                  <p className="mt-1 text-sm text-slate-500">{text}</p>
                </div>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// Invitation for sellers, with a background video
function SellWithUs() {
  return (
    <Reveal variant="zoom" className="mx-auto max-w-7xl px-4 pt-16">
      <div className="relative overflow-hidden rounded-3xl bg-brand-800 text-white shadow-xl">
        <AutoVideo src="/videos/seller.mp4" poster="/images/categories/Clothing.jpg" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-brand-950/95 via-brand-900/85 to-brand-800/30" />
        <div className="blob-drift absolute -right-20 -top-20 h-72 w-72 rounded-full bg-accent-400/20 blur-3xl" />
        <div className="relative grid gap-8 p-8 md:grid-cols-[1.3fr_1fr] md:p-14">
          <div>
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.25em] text-accent-300">
              <Store className="h-4 w-4" /> For sellers
            </span>
            <h2 className="mt-3 text-3xl !text-white md:text-4xl">Open your store on ELVORA</h2>
            <p className="mt-3 max-w-lg text-brand-100">
              Create a free seller account, upload your products with photos and start receiving orders from customers across Pakistan.
            </p>
            <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
              {["Free to join, no monthly fee", "Your own seller dashboard", "Stock alerts and sales stats", "Cash on delivery handled"].map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <BadgeCheck className="h-5 w-5 shrink-0 text-accent-300" /> {t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register?type=seller" className="btn-gold pulse-ring px-6 py-3">
                Start selling <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/login?type=seller" className="btn border border-white/40 px-6 py-3 text-white hover:bg-white/10">
                Seller login
              </Link>
            </div>
          </div>
          <div className="hidden grid-cols-2 gap-4 self-center md:grid">
            {[["10", "Active sellers", ""], ["2,000", "Products listed", "+"], ["8,000", "Orders delivered", "+"], ["24", "Hours to dispatch", "h"]].map(([v, l, suffix]) => (
              <div key={l} className="rounded-2xl border border-white/15 bg-white/10 p-5 backdrop-blur">
                <div className="font-display text-3xl text-accent-300"><CountUp value={v} />{suffix}</div>
                <div className="mt-1 text-xs uppercase tracking-wider text-brand-100">{l}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  );
}

// Products this person looked at before (ids are saved by the product page)
function RecentlyViewed() {
  const [items, setItems] = useState([]);
  useEffect(() => {
    let ids = [];
    try {
      ids = JSON.parse(localStorage.getItem("elvora_recent") || "[]").slice(0, 4);
    } catch (e) {
      /* storage blocked */
    }
    if (ids.length === 0) return;
    Promise.all(ids.map((id) => api.get("/products/" + id).then((d) => d.product).catch(() => null))).then((list) =>
      setItems(list.filter(Boolean))
    );
  }, []);
  if (items.length === 0) return null;
  return (
    <Section title="Recently viewed" subtitle="Pick up where you left off">
      <ProductGrid items={items} />
    </Section>
  );
}

function Newsletter() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  return (
    <Reveal className="mx-auto max-w-7xl px-4 py-14">
      <div className="rounded-3xl bg-brand-600 px-6 py-10 text-center text-white ring-1 ring-accent-400/30 md:px-16">
        <h2 className="text-2xl font-extrabold !text-white">Get deals in your inbox</h2>
        <p className="mt-2 text-sm text-brand-200">Join ELVORA and never miss a discount.</p>
        <form
          className="mx-auto mt-6 flex max-w-md gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            toast.success("Thanks for subscribing!");
            setEmail("");
          }}
        >
          <input className="input flex-1" type="email" required placeholder="Your email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn-gold">Subscribe</button>
        </form>
      </div>
    </Reveal>
  );
}

// Well-known brands on the store (click to see that brand's products)
const BRANDS = ["Apple", "Samsung", "Dell", "Nike", "Puma", "Gul Ahmed", "Khaadi", "Dior", "Rolex", "Ray-Ban", "Dawlance", "Interwood", "Nestle", "Wilson"];

function TopBrands() {
  return (
    <Section title="Top brands" subtitle="Original products from brands you trust">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {BRANDS.map((b) => (
          <Link
            key={b}
            to={"/products?brand=" + encodeURIComponent(b)}
            className="lift flex h-16 items-center justify-center rounded-xl border border-slate-200 bg-white px-2 text-center font-display text-lg text-slate-700 shadow-sm hover:border-accent-300 hover:text-brand-700"
          >
            {b}
          </Link>
        ))}
      </div>
    </Section>
  );
}

// One row of 4 products from a category (busier, marketplace-style home page)
function CategoryRow({ category, title, subtitle }) {
  const [items, setItems] = useState(null);
  useEffect(() => {
    api.get("/products?category=" + encodeURIComponent(category) + "&inStock=true&sort=discount&limit=4").then((d) => setItems(d.items)).catch(() => setItems([]));
  }, [category]);
  if (items && items.length === 0) return null;
  return (
    <Section title={title} subtitle={subtitle} to={"/products?category=" + encodeURIComponent(category)}>
      <ProductGrid items={items || []} loading={!items} count={4} />
    </Section>
  );
}

export default function Home() {
  const [deals, setDeals] = useState(null);
  const [topRated, setTopRated] = useState(null);
  const [latest, setLatest] = useState(null);
  const [meta, setMeta] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/products/deals").then((d) => setDeals(d.items)),
      api.get("/products/top-rated").then((d) => setTopRated(d.items)),
      api.get("/products?sort=newest&limit=8").then((d) => setLatest(d.items)),
      api.get("/products/meta").then(setMeta),
    ]).catch((e) => setError(e.message));
  }, []);

  const categories = meta ? meta.categories : Object.keys(CATEGORY_THEME).map((name) => ({ name }));
  const totalProducts = meta ? Math.floor(meta.categories.reduce((n, c) => n + c.count, 0) / 100) * 100 : 2000;

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-700 to-brand-600 text-white">
        <HeroMedia />
        <div className="blob-drift absolute -right-24 -top-24 h-96 w-96 rounded-full bg-accent-400/15 blur-3xl" />
        <div className="blob-drift absolute -bottom-32 left-1/3 h-96 w-96 rounded-full bg-brand-400/20 blur-3xl" style={{ animationDelay: "-6s" }} />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 md:grid-cols-2 md:py-28">
          <div>
            <span className="anim-slide-up badge border border-accent-400/40 bg-accent-400/10 uppercase tracking-[0.2em] text-accent-200 backdrop-blur">
              New season, new deals
            </span>
            <h1 className="mt-5 text-4xl leading-[1.1] !text-white md:text-6xl">
              {["Everything", "you", "love,"].map((w, i) => (
                <span key={w}><span className="word-in" style={{ animationDelay: 150 + i * 110 + "ms" }}>{w}</span>{" "}</span>
              ))}
              <br />
              {["delivered", "to", "your"].map((w, i) => (
                <span key={w}><span className="word-in" style={{ animationDelay: 480 + i * 110 + "ms" }}>{w}</span>{" "}</span>
              ))}
              <span className="word-in text-shine" style={{ animationDelay: "810ms" }}>door.</span>
            </h1>
            <p className="anim-slide-up mt-5 max-w-md text-lg text-brand-100" style={{ animationDelay: "900ms" }}>
              Thousands of products across electronics, fashion, groceries, sports, furniture and more, with fair prices and fast checkout.
            </p>
            <div className="anim-slide-up mt-8 flex flex-wrap gap-3" style={{ animationDelay: "1000ms" }}>
              <Link to="/products" className="btn-gold px-6 py-3">
                Shop now <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/products?sort=discount" className="btn border border-white/40 px-6 py-3 text-white backdrop-blur hover:bg-white/10">
                See discounts
              </Link>
            </div>
            <div className="anim-slide-up mt-10 flex gap-8 text-white" style={{ animationDelay: "1100ms" }}>
              {[[String(totalProducts), "+", "Products"], [String(Math.max(categories.length, 9)), "", "Categories"], ["500", "+", "Happy customers"]].map(([v, suffix, l]) => (
                <div key={l}>
                  <div className="font-display text-3xl text-accent-300"><CountUp value={v} />{suffix}</div>
                  <div className="text-xs uppercase tracking-wider text-brand-200">{l}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Floating real product photos */}
          <div className="relative hidden h-[500px] md:block">
            {[
              ["/images/products/iphone-13-pro.jpg", "Smartphones", "left-6 top-0 w-56 -rotate-6", 0],
              ["/images/products/nike-air-jordan-1.jpg", "Sneakers", "right-0 top-10 w-60 rotate-3", 500],
              ["/images/products/dior-jadore.jpg", "Fragrances", "bottom-0 left-28 w-48 rotate-2", 1000],
            ].map(([src, label, pos, delay]) => (
              <div key={src} className={"absolute " + pos}>
                <div className="float-slow anim-slide-up overflow-hidden rounded-3xl border border-white/20 bg-white/10 p-2 shadow-2xl backdrop-blur" style={{ animationDelay: delay + "ms" }}>
                  <img src={src} alt={label} className="aspect-square w-full rounded-2xl object-cover" />
                  <div className="px-2 pb-1 pt-2 text-sm font-semibold text-white">{label}</div>
                </div>
              </div>
            ))}
            <div className="spin-slow absolute right-16 bottom-10 h-24 w-24 rounded-full border border-dashed border-accent-300/50" />
          </div>
        </div>
        <ChevronDown className="scroll-cue absolute bottom-6 left-1/2 hidden h-6 w-6 -translate-x-1/2 text-accent-200 md:block" aria-hidden="true" />
      </section>

      {/* Trust strip */}
      <section className="mx-auto -mt-8 max-w-7xl px-4">
        <div className="card anim-slide-up relative grid grid-cols-2 gap-4 p-5 shadow-lg lg:grid-cols-4" style={{ animationDelay: "1200ms" }}>
          {[
            [Truck, "Fast delivery", "Cash on delivery available"],
            [ShieldCheck, "Safe checkout", "Every order is protected"],
            [RotateCcw, "Easy cancellation", "Cancel before it ships"],
            [Headphones, "Friendly support", "We are here to help"],
          ].map(([Icon, t, s]) => (
            <div key={t} className="group flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition duration-300 group-hover:-translate-y-1 group-hover:bg-brand-600 group-hover:text-accent-300">
                <Icon className="h-5 w-5" />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-900">{t}</div>
                <div className="text-xs text-slate-500">{s}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {error && (
        <div className="mx-auto mt-8 max-w-7xl px-4">
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
        </div>
      )}

      {/* Categories */}
      <Section title="Shop by category" subtitle="Hover a category to see it come alive">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {categories.map((c) => {
            const theme = CATEGORY_THEME[c.name] || { from: "#64748b", to: "#cbd5e1", emoji: "🛍️" };
            return (
              <Link
                key={c.name}
                to={"/products?category=" + encodeURIComponent(c.name)}
                className="lift group relative h-40 overflow-hidden rounded-2xl p-5 text-white shadow-sm md:h-48"
                style={{ background: "linear-gradient(135deg, " + theme.from + ", " + theme.to + ")" }}
              >
                <CategoryMedia name={c.name} />
                <div className="relative flex h-full flex-col justify-end">
                  <div className="font-display text-xl drop-shadow">{c.name}</div>
                  {c.count !== undefined && <div className="text-xs text-white/90">{c.count.toLocaleString()} products</div>}
                  <span className="mt-2 inline-flex max-h-0 items-center gap-1 overflow-hidden text-xs font-semibold text-accent-200 opacity-0 transition-all duration-300 group-hover:max-h-6 group-hover:opacity-100">
                    Explore <ArrowRight className="h-3 w-3" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </Section>

      <TopBrands />

      <FlashSale items={(deals || []).slice(0, 4)} loading={!deals && !error} />

      <CategoryRow category="Electronics" title="Phones, laptops & gadgets" subtitle="Apple, Samsung, Dell and more" />
      <CategoryRow category="Groceries" title="Daily groceries" subtitle="Fresh fruit, vegetables and pantry staples" />

      <Section title="Top rated" subtitle="Loved by our customers" to="/products">
        <ProductGrid items={topRated || []} loading={!topRated && !error} count={4} />
      </Section>

      <PromoBanners />

      <HowItWorks />

      <Section title="New arrivals" subtitle="Just added to the store" to="/products?sort=newest">
        <ProductGrid items={latest || []} loading={!latest && !error} count={8} />
      </Section>

      <CategoryRow category="Clothing" title="Fashion picks" subtitle="Shirts, sneakers and lawn from top brands" />
      <CategoryRow category="Sports" title="Sports zone" subtitle="Cricket, football, tennis and more" />

      <SellWithUs />

      <RecentlyViewed />

      <Newsletter />
    </div>
  );
}
