import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;

  // Show at most 5 page numbers around the current page
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  const numbers = [];
  for (let i = start; i <= Math.min(pages, start + 4); i++) numbers.push(i);

  return (
    <div className="mt-8 flex items-center justify-center gap-1">
      <button className="btn-outline btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft className="h-4 w-4" />
      </button>
      {numbers.map((n) => (
        <button
          key={n}
          onClick={() => onChange(n)}
          className={n === page ? "btn-primary btn-sm min-w-[2.25rem]" : "btn-outline btn-sm min-w-[2.25rem]"}
        >
          {n}
        </button>
      ))}
      <button className="btn-outline btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>
        <ChevronRight className="h-4 w-4" />
      </button>
      <span className="ml-3 hidden text-xs text-slate-500 sm:inline">
        Page {page} of {pages}
      </span>
    </div>
  );
}
