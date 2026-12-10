import { useState } from "react";
import { Heart } from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import { useAuth } from "../context/AuthContext";

export default function WishlistButton({ productId, className = "" }) {
  const { user } = useAuth();
  const { ids, toggle } = useWishlist();
  const [pop, setPop] = useState(0);
  if (user && user.role !== "customer") return null;
  const saved = ids.includes(String(productId));

  const onClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setPop((n) => n + 1);
    toggle(String(productId));
  };

  return (
    <button
      onClick={onClick}
      aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
      className={"flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow transition hover:scale-110 " + className}
    >
      <Heart key={pop} className={"h-4 w-4 " + (pop ? "anim-heart " : "") + (saved ? "fill-rose-500 text-rose-500" : "text-slate-500")} />
    </button>
  );
}
