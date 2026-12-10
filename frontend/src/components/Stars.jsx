import { Star } from "lucide-react";

export default function Stars({ rating = 0, count, size = "h-4 w-4" }) {
  return (
    <span className="inline-flex items-center gap-1">
      <span className="inline-flex">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className={size + " " + (rating >= i - 0.25 ? "fill-accent-400 text-accent-400" : "fill-slate-200 text-slate-200")}
          />
        ))}
      </span>
      {count !== undefined && (
        <span className="text-xs text-slate-500">
          {rating > 0 ? rating.toFixed(1) : "No reviews"}
          {count > 0 && " (" + count + ")"}
        </span>
      )}
    </span>
  );
}
