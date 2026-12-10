import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { api, qs } from "../api";
import ProductImage from "./ProductImage";
import { money } from "../utils";

// Search field with a live suggestion list
export default function SearchBox() {
  const navigate = useNavigate();
  const [text, setText] = useState("");
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    const q = text.trim();
    if (q.length < 2) {
      setItems([]);
      return;
    }
    const id = setTimeout(() => {
      api
        .get("/products" + qs({ search: q, limit: 6 }))
        .then((d) => setItems(d.items))
        .catch(() => setItems([]));
    }, 300);
    return () => clearTimeout(id);
  }, [text]);

  useEffect(() => {
    const onClick = (e) => box.current && !box.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const submit = (e) => {
    e.preventDefault();
    setOpen(false);
    navigate("/products?search=" + encodeURIComponent(text.trim()));
  };

  return (
    <form onSubmit={submit} className="order-last flex w-full basis-full md:order-none md:w-auto md:flex-1 md:basis-0">
      <div className="relative w-full max-w-xl" ref={box}>
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search for phones, shoes, books..."
          className="input !rounded-full !bg-slate-100 !pl-10"
        />
        {open && items.length > 0 && (
          <div className="anim-pop absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
            {items.map((p) => (
              <button
                type="button"
                key={p._id}
                onClick={() => {
                  setOpen(false);
                  setText("");
                  navigate("/product/" + p._id);
                }}
                className="flex w-full items-center gap-3 px-3 py-2 text-left hover:bg-slate-50"
              >
                <span className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-slate-100"><ProductImage product={p} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium text-slate-800">{p.title}</span>
                  <span className="text-xs text-slate-400">{p.category}</span>
                </span>
                <span className="text-sm font-semibold text-slate-900">{money(p.finalPrice)}</span>
              </button>
            ))}
            <button type="submit" className="w-full border-t border-slate-100 py-2 text-center text-sm font-semibold text-brand-600 hover:bg-slate-50">
              See all results for "{text.trim()}"
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
