import { useEffect, useRef, useState } from "react";
import { ImagePlus, Plus, Star, Trash2, X } from "lucide-react";
import { api, uploadImage } from "../api";
import { ErrorBox, Modal } from "./Ui";
import { useToast } from "../context/ToastContext";

const CATEGORIES = ["Electronics", "Clothing", "Home", "Books", "Beauty", "Accessories", "Sports", "Groceries", "Furniture"];

// One form for adding / editing a product. Used by the seller and by the admin.
//   endpoints: { create: "/seller/products", update: (id) => "/seller/products/" + id }
//   askSeller: admin only, shows a "Seller" drop-down
export default function ProductFormModal({ product, endpoints, askSeller = false, onClose, onSaved }) {
  const toast = useToast();
  const editing = !!product;
  const attrs = (product && product.attributes) || {};
  const { description: oldDescription = "", ...oldSpecs } = attrs;

  const [form, setForm] = useState({
    title: product ? product.title : "",
    category: product ? product.category : "Electronics",
    brand: product ? product.brand || "" : "",
    price: product ? String(product.price) : "",
    discount: product ? String(product.discount || 0) : "0",
    stock: "10",
    sellerId: "",
    description: oldDescription,
  });
  const [images, setImages] = useState(product ? product.images || [] : []);
  const [specs, setSpecs] = useState(Object.entries(oldSpecs).map(([k, v]) => [k, String(v)]));
  const [sellers, setSellers] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const fileInput = useRef(null);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  useEffect(() => {
    if (!askSeller || editing) return;
    api.get("/admin/sellers").then((d) => setSellers(d.items)).catch(() => {});
  }, []);

  const onFiles = async (fileList) => {
    const files = Array.from(fileList).slice(0, 5 - images.length);
    if (files.length === 0) return;
    setError("");
    setUploading(true);
    try {
      const urls = [];
      for (const f of files) urls.push(await uploadImage(f));
      setImages((old) => [...old, ...urls].slice(0, 5));
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  };

  const makeMain = (i) => setImages((old) => [old[i], ...old.filter((_, j) => j !== i)]);
  const removeImage = (i) => setImages((old) => old.filter((_, j) => j !== i));
  const setSpec = (i, pos, value) => setSpecs((old) => old.map((row, j) => (j === i ? (pos === 0 ? [value, row[1]] : [row[0], value]) : row)));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const attributes = {};
      specs.forEach(([k, v]) => {
        if (k.trim() && v.trim()) attributes[k.trim()] = v.trim();
      });
      if (form.description.trim()) attributes.description = form.description.trim();

      const body = {
        title: form.title,
        category: form.category,
        brand: form.brand,
        price: Number(form.price),
        discount: Number(form.discount),
        attributes,
        images,
      };
      if (editing) {
        await api.put(endpoints.update(product._id), body);
        toast.success("Product updated");
      } else {
        body.stock = Number(form.stock);
        if (askSeller && form.sellerId) body.sellerId = form.sellerId;
        await api.post(endpoints.create, body);
        toast.success("Product added to the shop");
      }
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={editing ? "Edit product" : "Add a new product"} onClose={onClose} wide>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label className="label">Title</label>
          <input className="input" required value={form.title} onChange={set("title")} placeholder="Zenix Smartphone Pro 12" />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={form.category} onChange={set("category")}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Brand</label>
          <input className="input" value={form.brand} onChange={set("brand")} />
        </div>
        <div>
          <label className="label">Price (Rs.)</label>
          <input className="input" type="number" min="1" required value={form.price} onChange={set("price")} />
        </div>
        <div>
          <label className="label">Discount (%)</label>
          <input className="input" type="number" min="0" max="100" value={form.discount} onChange={set("discount")} />
        </div>
        {!editing && (
          <div>
            <label className="label">Stock (pieces)</label>
            <input className="input" type="number" min="0" required value={form.stock} onChange={set("stock")} />
          </div>
        )}
        {askSeller && !editing && (
          <div>
            <label className="label">Seller</label>
            <select className="input" value={form.sellerId} onChange={set("sellerId")}>
              <option value="">ELVORA (admin shop)</option>
              {sellers.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
            </select>
          </div>
        )}
        {editing && <p className="self-end text-xs text-slate-500">Stock changes use the "Restock" button (so they are logged).</p>}

        <div className="sm:col-span-2">
          <label className="label">Description</label>
          <textarea className="input" rows="3" maxLength="600" value={form.description} onChange={set("description")} placeholder="Tell customers about this product..." />
        </div>

        {/* Photos */}
        <div className="sm:col-span-2">
          <label className="label">Photos (up to 5, JPG / PNG / WEBP, max 4 MB each)</label>
          <div className="flex flex-wrap gap-3">
            {images.map((src, i) => (
              <div key={src + i} className="group relative h-24 w-24 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                <img src={src} alt="" className="h-full w-full object-cover" onError={(e) => (e.currentTarget.style.opacity = 0.2)} />
                {i === 0 && <span className="absolute left-1 top-1 rounded bg-brand-600 px-1.5 text-[10px] font-bold text-white">Main</span>}
                <div className="absolute inset-0 flex items-end justify-center gap-1 bg-black/0 pb-1 opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
                  {i !== 0 && (
                    <button type="button" onClick={() => makeMain(i)} title="Make main photo" className="rounded-full bg-white p-1.5 text-amber-600"><Star className="h-3.5 w-3.5" /></button>
                  )}
                  <button type="button" onClick={() => removeImage(i)} title="Remove" className="rounded-full bg-white p-1.5 text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
            {images.length < 5 && (
              <button
                type="button"
                onClick={() => fileInput.current && fileInput.current.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); onFiles(e.dataTransfer.files); }}
                className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 text-xs text-slate-500 hover:border-brand-400 hover:text-brand-600"
              >
                {uploading ? <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-brand-600" /> : <ImagePlus className="h-6 w-6" />}
                {uploading ? "Uploading" : "Add photo"}
              </button>
            )}
          </div>
          <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" multiple className="hidden" onChange={(e) => onFiles(e.target.files)} />
        </div>

        {/* Specifications */}
        <div className="sm:col-span-2">
          <div className="mb-1 flex items-center justify-between">
            <label className="label !mb-0">Specifications (optional)</label>
            <button type="button" className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600" onClick={() => specs.length < 12 && setSpecs([...specs, ["", ""]])}>
              <Plus className="h-3.5 w-3.5" /> Add row
            </button>
          </div>
          <div className="space-y-2">
            {specs.length === 0 && <p className="text-xs text-slate-400">For example: Color = Black, Warranty = 1 year</p>}
            {specs.map(([k, v], i) => (
              <div key={i} className="flex gap-2">
                <input className="input" placeholder="Name (Color)" value={k} onChange={(e) => setSpec(i, 0, e.target.value)} />
                <input className="input" placeholder="Value (Black)" value={v} onChange={(e) => setSpec(i, 1, e.target.value)} />
                <button type="button" className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600" onClick={() => setSpecs(specs.filter((_, j) => j !== i))}><X className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>

        <div className="sm:col-span-2"><ErrorBox message={error} /></div>
        <div className="flex justify-end gap-2 sm:col-span-2">
          <button type="button" className="btn-outline" onClick={onClose}>Cancel</button>
          <button className="btn-primary" disabled={busy || uploading}>{busy ? "Saving..." : editing ? "Save changes" : "Add product"}</button>
        </div>
      </form>
    </Modal>
  );
}
