import { useState } from "react";
import { CATEGORY_THEME, TYPE_EMOJI, photoType, productPhotos } from "../utils";

// Product photo with a soft fade-in while it loads. Falls back to a coloured tile with an icon.
export default function ProductImage({ product, className = "", large = false, index = 0 }) {
  const photos = productPhotos(product);
  const src = photos[index] || photos[0];
  const [failed, setFailed] = useState("");
  const [loaded, setLoaded] = useState("");
  const theme = CATEGORY_THEME[product.category] || { from: "#64748b", to: "#cbd5e1", emoji: "🛍️" };

  if (!src || failed === src) {
    return (
      <div
        className={"flex h-full w-full flex-col items-center justify-center " + className}
        style={{ background: "linear-gradient(135deg, " + theme.from + ", " + theme.to + ")" }}
      >
        <span className={large ? "text-8xl drop-shadow" : "text-5xl drop-shadow"}>{TYPE_EMOJI[photoType(product)] || theme.emoji}</span>
        {large && <span className="mt-3 text-sm font-medium text-white/90">{product.category}</span>}
      </div>
    );
  }

  return (
    <div className={"relative h-full w-full bg-slate-100 " + (loaded === src ? "" : "shimmer")}>
      <img
        key={src}
        src={src}
        alt={product.title}
        loading={large ? "eager" : "lazy"}
        decoding="async"
        onLoad={() => setLoaded(src)}
        onError={() => setFailed(src)}
        className={"h-full w-full object-cover transition-opacity duration-500 " + (loaded === src ? "opacity-100 " : "opacity-0 ") + className}
      />
    </div>
  );
}
