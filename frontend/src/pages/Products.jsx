import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SlidersHorizontal } from "lucide-react";
import { api, qs } from "../api";
import { ProductGrid } from "../components/ProductCard";
import Pagination from "../components/Pagination";
import { EmptyState, ErrorBox } from "../components/Ui";
import AutoVideo from "../components/AutoVideo";

const CATEGORY_BANNER = {
  Electronics: { video: "/videos/electronics.mp4", text: "Phones, tablets, earbuds, smart watches, laptops and more." },
  Clothing: { video: "/videos/clothing.mp4", text: "Everyday style for men, women and the whole family." },
  Home: { video: "/videos/home.mp4", text: "Kitchen helpers, bedding and lighting for a cosy home." },
  Books: { video: "/videos/books.mp4", text: "Novels, programming, self-help, kids' stories and more." },
  Beauty: { video: "/videos/beauty-products.mp4", text: "Skin care, fragrances and make-up from trusted brands." },
  Accessories: { video: "/videos/accessories.mp4", text: "Watches, sunglasses, handbags and jewellery." },
  Sports: { video: "/videos/sports.mp4", text: "Cricket, football, tennis and everything to stay active." },
  Groceries: { video: "/videos/groceries.mp4", text: "Fresh fruit, vegetables, pantry staples and drinks." },
  Furniture: { video: "/videos/furniture.mp4", text: "Sofas, beds, tables and chairs, delivered and assembled." },
};

const SORT_OPTIONS = [
  ["newest", "Newest"],
  ["price_asc", "Price: low to high"],
  ["price_desc", "Price: high to low"],
  ["discount", "Biggest discount"],
];

export default function Products() {
  const [params, setParams] = useSearchParams();
  const [meta, setMeta] = useState(null);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const search = params.get("search") || "";
  const category = params.get("category") || "";
  const brand = params.get("brand") || "";
  const sort = params.get("sort") || "newest";
  const inStock = params.get("inStock") || "";
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";
  const page = parseInt(params.get("page"), 10) || 1;

  const [min, setMin] = useState(minPrice);
  const [max, setMax] = useState(maxPrice);
  useEffect(() => {
    setMin(minPrice);
    setMax(maxPrice);
  }, [minPrice, maxPrice]);

  useEffect(() => {
    api.get("/products/meta").then(setMeta).catch(() => {});
  }, []);

  useEffect(() => {
    setData(null);
    setError("");
    api
      .get("/products" + qs({ search, category, brand, sort, inStock, minPrice, maxPrice, page, limit: 12 }))
      .then(setData)
      .catch((e) => setError(e.message));
  }, [search, category, brand, sort, inStock, minPrice, maxPrice, page]);

  // Changes one filter in the address bar (and goes back to page 1)
  const setParam = (changes) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    if (!("page" in changes)) next.delete("page");
    setParams(next);
  };

  const reset = () => setParams(new URLSearchParams(search ? { search } : {}));

  const Filters = (
    <div className="space-y-6">
      <div>
        <h4 className="mb-2 text-sm font-semibold text-slate-900">Category</h4>
        <div className="space-y-1">
          <button
            onClick={() => setParam({ category: "" })}
            className={"block w-full rounded-lg px-3 py-1.5 text-left text-sm " + (!category ? "bg-brand-50 font-semibold text-brand-700" : "text-slate-600 hover:bg-slate-100")}
          >
            All categories
          </button>
          {(meta ? meta.categories : []).map((c) => (
            <button
              key={c.name}
              onClick={() => setParam({ category: c.name })}
              className={"flex w-full items-center justify-between rounded-lg px-3 py-1.5 text-left text-sm " + (category === c.name ? "bg-brand-50 font-semibold text-brand-700" : "text-slate-600 hover:bg-slate-100")}
            >
              <span>{c.name}</span>
              <span className="text-xs text-slate-400">{c.count.toLocaleString()}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold text-slate-900">Brand</h4>
        <select className="input" value={brand} onChange={(e) => setParam({ brand: e.target.value })}>
          <option value="">All brands</option>
          {(meta ? meta.brands : []).map((b) => (
            <option key={b} value={b}>{b}</option>
          ))}
        </select>
      </div>

      <div>
        <h4 className="mb-2 text-sm font-semibold text-slate-900">Price (Rs.)</h4>
        <div className="flex items-center gap-2">
          <input className="input" type="number" min="0" placeholder="Min" value={min} onChange={(e) => setMin(e.target.value)} />
          <span className="text-slate-400">-</span>
          <input className="input" type="number" min="0" placeholder="Max" value={max} onChange={(e) => setMax(e.target.value)} />
        </div>
        <button className="btn-outline btn-sm mt-2 w-full" onClick={() => setParam({ minPrice: min, maxPrice: max })}>
          Apply price
        </button>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          className="h-4 w-4 rounded border-slate-300 text-brand-600"
          checked={inStock === "true"}
          onChange={(e) => setParam({ inStock: e.target.checked ? "true" : "" })}
        />
        In stock only
      </label>

      <button className="btn-outline w-full" onClick={reset}>Clear filters</button>
    </div>
  );

  const banner = CATEGORY_BANNER[category];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {banner && !search && (
        <div key={category} className="anim-zoom-in relative mb-8 flex h-48 items-end overflow-hidden rounded-3xl bg-brand-800 p-7 text-white shadow-sm md:h-56">
          <AutoVideo src={banner.video} poster={"/images/categories/" + category + ".jpg"} className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950/90 via-brand-900/60 to-transparent" />
          <div className="relative">
            <span className="text-xs font-semibold uppercase tracking-[0.25em] text-accent-300">Category</span>
            <h2 className="mt-1 text-4xl !text-white">{category}</h2>
            <p className="mt-1 max-w-md text-sm text-brand-100">{banner.text}</p>
          </div>
        </div>
      )}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl">{search ? 'Results for "' + search + '"' : category || "All products"}</h1>
          <p className="mt-1 text-sm text-slate-500">
            {data ? data.total.toLocaleString() + " products found" : "Loading..."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button className="btn-outline lg:hidden" onClick={() => setShowFilters((s) => !s)}>
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
          <select className="input !w-auto" value={sort} onChange={(e) => setParam({ sort: e.target.value })}>
            {SORT_OPTIONS.map(([v, label]) => (
              <option key={v} value={v}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside className={(showFilters ? "block" : "hidden") + " lg:block"}>
          <div className="card p-5 lg:sticky lg:top-24">{Filters}</div>
        </aside>

        <div>
          <ErrorBox message={error} />
          {!error && data && data.items.length === 0 && (
            <EmptyState icon="🔍" title="No products found" text="Try a different search or clear some filters.">
              <button className="btn-primary" onClick={reset}>Clear filters</button>
            </EmptyState>
          )}
          {!error && (!data || data.items.length > 0) && (
            <>
              <ProductGrid items={data ? data.items : []} loading={!data} count={12} />
              {data && <Pagination page={data.page} pages={data.pages} onChange={(p) => { setParam({ page: String(p) }); window.scrollTo(0, 0); }} />}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
