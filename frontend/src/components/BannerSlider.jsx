import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronLeft, ChevronRight, Copy, Store, Truck } from "lucide-react";
import { useToast } from "../context/ToastContext";

// Marketplace-style offer banners (like Daraz / Amazon) built from real product photos.
// Changes every few seconds, pauses on hover, has arrows, dots, keyboard and swipe support.
// [photo file, name shown under the photo]
const P = (name, label) => ["/images/products/" + name + ".jpg", label];
const SLIDES = [
  {
    tag: "Mega tech sale",
    title: "Phones & laptops",
    highlight: "up to 30% off",
    text: "Apple, Samsung, Dell and more, with official warranty.",
    cta: "Shop electronics",
    to: "/products?category=Electronics&sort=discount",
    bg: "from-brand-900 via-brand-700 to-brand-500",
    photos: [P("iphone-13-pro", "iPhone 13 Pro"), P("macbook-pro-14", "MacBook Pro 14"), P("samsung-galaxy-s10", "Galaxy S10")],
  },
  {
    tag: "New arrivals",
    title: "Fresh kicks",
    highlight: "for every step",
    text: "Nike, Puma and Off-White sneakers, delivered in 2 to 5 days.",
    cta: "Shop sneakers",
    to: "/products?category=Clothing",
    bg: "from-[#3B2A14] via-[#7A5A2C] to-[#C9A15A]",
    photos: [P("nike-air-jordan-1", "Nike Air Jordan 1"), P("puma-future-rider", "Puma Future Rider"), P("off-white-sneakers", "Off-White Sneakers")],
  },
  {
    tag: "Daily essentials",
    title: "Groceries",
    highlight: "at your door",
    text: "Fresh fruit, vegetables and pantry staples. Cash on delivery.",
    cta: "Shop groceries",
    to: "/products?category=Groceries",
    bg: "from-[#1F3B12] via-[#3F6212] to-[#7DA33A]",
    photos: [P("strawberry", "Fresh Strawberries"), P("honey-jar", "Pure Honey"), P("apple", "Red Apples")],
  },
  {
    tag: "Signature scents",
    title: "Fragrances",
    highlight: "you'll love",
    text: "Dior, Chanel, Gucci and Calvin Klein, 100% original.",
    cta: "Shop beauty",
    to: "/products?category=Beauty",
    bg: "from-[#2A1730] via-[#5B3463] to-[#A9779B]",
    photos: [P("dior-jadore", "Dior J'adore"), P("chanel-coco-noir", "Chanel Coco Noir"), P("gucci-bloom", "Gucci Bloom")],
  },
];
const SECONDS = 5;

// One framed product photo with its name (white photo inside a glass border)
function Frame({ src, label, delay, big }) {
  return (
    <div className="banner-card group/card h-full" style={{ animationDelay: delay + "ms" }}>
      <div className="flex h-full flex-col rounded-2xl border border-white/35 bg-white/15 p-1.5 shadow-xl backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-white/70 hover:bg-white/25">
        <div className="relative min-h-0 flex-1 overflow-hidden rounded-xl bg-white">
          <img src={src} alt={label} className={"absolute inset-0 h-full w-full object-contain transition duration-500 group-hover/card:scale-110 " + (big ? "p-4" : "p-2.5")} />
        </div>
        <div className={"truncate px-1.5 pt-1.5 text-center font-semibold text-white " + (big ? "text-sm" : "text-xs")}>{label}</div>
      </div>
    </div>
  );
}

// Right side of a banner: one big photo + two smaller ones, each in its own frame (no overlap)
function Photos({ photos }) {
  const [main, ...rest] = photos;
  return (
    <div className="absolute inset-y-0 right-0 hidden w-[52%] items-center py-9 pr-16 md:flex lg:w-[50%]">
      <div className="grid h-full max-h-[290px] w-full grid-cols-[1.25fr_1fr] grid-rows-2 gap-3">
        <div className="row-span-2"><Frame src={main[0]} label={main[1]} delay={150} big /></div>
        {rest.map(([src, label], n) => (
          <Frame key={src} src={src} label={label} delay={300 + n * 150} />
        ))}
      </div>
    </div>
  );
}

export default function BannerSlider() {
  const toast = useToast();
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const touch = useRef(null);
  const go = (n) => setI((n + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    if (paused) return;
    const t = setTimeout(() => !document.hidden && go(i + 1), SECONDS * 1000);
    return () => clearTimeout(t);
  }, [i, paused]);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText("WELCOME10");
      toast.success("Code WELCOME10 copied");
    } catch (e) {
      toast.success("Use code WELCOME10 at checkout");
    }
  };

  return (
    <section className="mx-auto max-w-7xl px-4 pt-5">
      <h1 className="sr-only">ELVORA: online shopping in Pakistan</h1>
      <div className="grid gap-4 lg:grid-cols-[1fr_300px]">
        {/* Main slider */}
        <div
          className="relative h-72 overflow-hidden rounded-3xl shadow-lg sm:h-80 lg:h-[360px]"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touch.current === null) return;
            const dx = e.changedTouches[0].clientX - touch.current;
            if (Math.abs(dx) > 40) go(dx < 0 ? i + 1 : i - 1);
            touch.current = null;
          }}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(i + 1);
            if (e.key === "ArrowLeft") go(i - 1);
          }}
          role="region"
          aria-roledescription="carousel"
          aria-label="Offers"
        >
          {SLIDES.map((s, n) => (
            <div
              key={s.title}
              className={"banner-slide banner-bg absolute inset-0 bg-gradient-to-br text-white " + s.bg + (n === i ? " is-active" : "")}
              aria-hidden={n !== i}
            >
              <div className="absolute -left-16 -top-24 h-72 w-72 rounded-full bg-white/10 blur-2xl" />
              <div className="absolute -bottom-24 right-1/4 h-72 w-72 rounded-full bg-black/10 blur-2xl" />
              <div className="spin-slow absolute -right-20 -top-20 h-64 w-64 rounded-full border border-dashed border-white/20" />
              <div className="absolute bottom-8 left-1/2 h-24 w-24 rounded-full border border-white/10" />
              {n === i && <Photos photos={s.photos} />}
              {n === i && (
                <div className="relative flex h-full max-w-md flex-col justify-center p-7 md:max-w-[48%] sm:p-10">
                  <span className="banner-text badge w-fit border border-white/30 bg-white/10 uppercase tracking-[0.18em] text-white backdrop-blur" style={{ animationDelay: "60ms" }}>
                    {s.tag}
                  </span>
                  <h2 className="banner-text mt-3 text-3xl leading-tight !text-white sm:text-4xl lg:text-5xl" style={{ animationDelay: "140ms" }}>
                    {s.title}
                    <span className="text-shine block">{s.highlight}</span>
                  </h2>
                  <p className="banner-text mt-3 text-sm text-white/85 sm:text-base" style={{ animationDelay: "220ms" }}>{s.text}</p>
                  <Link
                    to={s.to}
                    tabIndex={n === i ? 0 : -1}
                    className="banner-text btn mt-5 w-fit bg-white px-5 py-2.5 font-semibold text-brand-800 shadow hover:bg-accent-100"
                    style={{ animationDelay: "300ms" }}
                  >
                    {s.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>
          ))}

          <button onClick={() => go(i - 1)} className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/80 p-2 text-slate-800 shadow transition hover:bg-white sm:block" aria-label="Previous offer">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button onClick={() => go(i + 1)} className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-white/80 p-2 text-slate-800 shadow transition hover:bg-white sm:block" aria-label="Next offer">
            <ChevronRight className="h-5 w-5" />
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {SLIDES.map((s, n) => (
              <button
                key={s.title}
                onClick={() => go(n)}
                className={"relative h-2 overflow-hidden rounded-full transition-all duration-300 " + (n === i ? "w-10 bg-white/35" : "w-2 bg-white/50 hover:bg-white/80")}
                aria-label={"Show offer: " + s.title}
                aria-current={n === i}
              >
                {n === i && (
                  <span
                    key={"fill-" + i}
                    className="banner-progress absolute inset-y-0 left-0 rounded-full bg-white"
                    style={{ animationDuration: SECONDS + "s", animationPlayState: paused ? "paused" : "running" }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Side offers (stacked on the right on big screens, side by side below on phones) */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
          <button
            onClick={copyCode}
            className="lift group relative overflow-hidden rounded-3xl bg-gradient-to-br from-accent-300 to-accent-500 p-5 text-left text-brand-900 shadow-sm"
          >
            <div className="text-xs font-semibold uppercase tracking-[0.18em]">New here?</div>
            <div className="mt-1 font-display text-2xl leading-tight sm:text-3xl">10% off</div>
            <div className="text-sm">your first order</div>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-lg border-2 border-dashed border-brand-800/40 bg-white/60 px-2.5 py-1 font-mono text-sm font-bold">
              WELCOME10 <Copy className="h-3.5 w-3.5" />
            </span>
            <Truck className="absolute -bottom-3 -right-3 h-20 w-20 text-brand-900/10 transition duration-500 group-hover:-translate-x-2" />
          </button>
          <Link
            to="/register?type=seller"
            className="lift group relative overflow-hidden rounded-3xl bg-brand-800 p-5 text-white shadow-sm"
          >
            <div className="text-xs font-semibold uppercase tracking-[0.18em] text-accent-300">For businesses</div>
            <div className="mt-1 font-display text-2xl leading-tight sm:text-3xl">Sell on ELVORA</div>
            <div className="text-sm text-brand-100">Open your store for free</div>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent-200">
              Start selling <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
            <Store className="absolute -bottom-3 -right-3 h-20 w-20 text-white/10 transition duration-500 group-hover:-rotate-12" />
          </Link>
        </div>
      </div>
    </section>
  );
}
