import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../api";
import { ProductGrid } from "../components/ProductCard";
import { EmptyState, ErrorBox } from "../components/Ui";
import { useWishlist } from "../context/WishlistContext";

export default function Wishlist() {
  const { ids } = useWishlist();
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api
      .get("/wishlist")
      .then((d) => setItems(d.items))
      .catch((e) => setError(e.message));
  }, []);

  // when a heart is removed on this page, the card disappears
  const shown = (items || []).filter((p) => ids.includes(String(p._id)));

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-1 text-2xl">My wishlist</h1>
      <p className="mb-6 text-sm text-slate-500">Products you saved for later.</p>
      <ErrorBox message={error} />
      {items && shown.length === 0 ? (
        <EmptyState icon="💜" title="Nothing saved yet" text="Tap the heart on any product to save it here.">
          <Link to="/products" className="btn-primary">Browse products</Link>
        </EmptyState>
      ) : (
        <ProductGrid items={shown} loading={!items && !error} count={4} />
      )}
    </div>
  );
}
