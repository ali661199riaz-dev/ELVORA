import { ShoppingBag, Store } from "lucide-react";
import AutoVideo from "./AutoVideo";

export const ACCOUNT_TYPES = {
  customer: {
    label: "Customer",
    short: "I want to shop",
    icon: ShoppingBag,
    video: "/videos/promo-fashion.mp4",
    poster: "/images/categories/Clothing.jpg",
    title: "Shop everything you love",
    text: "Track orders, save favourites to your wishlist and check out in seconds.",
    points: ["Thousands of products", "Cash on delivery", "Easy order tracking"],
  },
  seller: {
    label: "Seller",
    short: "I want to sell",
    icon: Store,
    video: "/videos/step-pack.mp4",
    poster: "/images/hero-store.jpg",
    title: "Grow your business with ELVORA",
    text: "Open your store, list products with photos and reach customers all over Pakistan.",
    points: ["Free to open a store", "Your own seller dashboard", "Orders and stock in one place"],
  },
};

// Customer / Seller switch with a sliding highlight
export function AccountTypeSwitch({ value, onChange }) {
  return (
    <div role="radiogroup" aria-label="Account type" className="relative grid grid-cols-2 rounded-xl bg-slate-100 p-1">
      <span
        aria-hidden="true"
        className="absolute bottom-1 top-1 w-[calc(50%-4px)] rounded-lg bg-white shadow-sm ring-1 ring-slate-200 transition-transform duration-300 ease-out"
        style={{ transform: value === "seller" ? "translateX(calc(100% + 0px))" : "translateX(0)", left: 4 }}
      />
      {Object.entries(ACCOUNT_TYPES).map(([key, t]) => {
        const Icon = t.icon;
        const active = value === key;
        return (
          <button
            key={key}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(key)}
            className={"relative z-10 flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition-colors " + (active ? "text-brand-700" : "text-slate-500 hover:text-slate-700")}
          >
            <Icon className="h-4 w-4" /> {t.label}
          </button>
        );
      })}
    </div>
  );
}

// Big video panel next to the login / sign-up form. Changes with the account type.
export function AuthMediaPanel({ type }) {
  const t = ACCOUNT_TYPES[type];
  return (
    <div className="relative hidden overflow-hidden rounded-3xl bg-brand-800 text-white shadow-xl md:sticky md:top-24 md:block md:h-[min(640px,calc(100vh-8rem))] md:self-start">
      {Object.entries(ACCOUNT_TYPES).map(([key, v]) => (
        <AutoVideo
          key={key}
          src={v.video}
          poster={v.poster}
          className={"absolute inset-0 h-full w-full object-cover transition-opacity duration-700 " + (key === type ? "opacity-100" : "opacity-0")}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-t from-brand-950/95 via-brand-900/60 to-brand-800/20" />
      <div key={type} className="absolute inset-x-0 bottom-0 p-8 anim-slide-up">
        <span className="badge border border-accent-400/40 bg-accent-400/15 uppercase tracking-[0.2em] text-accent-200 backdrop-blur">
          {t.label} account
        </span>
        <h2 className="mt-4 text-3xl !text-white">{t.title}</h2>
        <p className="mt-2 max-w-sm text-sm text-brand-100">{t.text}</p>
        <ul className="mt-5 space-y-2 text-sm">
          {t.points.map((p, i) => (
            <li key={p} className="flex items-center gap-2 anim-slide-up" style={{ animationDelay: 120 + i * 90 + "ms" }}>
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-400 text-[11px] font-bold text-brand-800">✓</span>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
