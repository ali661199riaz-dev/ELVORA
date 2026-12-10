// ELVORA logo - "the Spark Bag": a shopping bag with an "E" cut into it,
// the small diamond is the "spark" of a great find.
// Colours and fonts follow "ELVORA - Logo system v1".

export const BRAND = {
  emerald: "#0F3D3E",
  gold: "#D9B779",
  ivory: "#F7F4EE",
  goldText: "#8C6A35",
};

// The bag icon only. `bag` = bag colour, `mark` = colour of the E and diamond.
export function BagMark({ className = "h-10 w-auto", bag = BRAND.emerald, mark = BRAND.gold, title }) {
  return (
    <svg viewBox="28 36 556 684" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {/* handle */}
      <path d="M189.5 240V176.5a116 116 0 0 1 232 0V240" fill="none" stroke={bag} strokeWidth="39" />
      {/* bag body */}
      <path d="M74 236H538L579 668Q583 717 535 717H77Q29 717 33 668Z" fill={bag} />
      {/* E */}
      <g fill={mark}>
        <rect x="199" y="336" width="48" height="281" rx="7" />
        <rect x="199" y="336" width="215" height="48" rx="7" />
        <rect x="199" y="569" width="215" height="48" rx="7" />
        <rect x="199" y="452" width="132" height="48" rx="9" />
        {/* the spark */}
        <path d="M398 429L421 476L398 523L375 476Z" strokeLinejoin="round" stroke={mark} strokeWidth="4" />
      </g>
    </svg>
  );
}

const SIZES = {
  sm: { icon: "h-8", word: "text-xl", tag: "text-[8px]", gap: "gap-2.5" },
  md: { icon: "h-10", word: "text-[26px]", tag: "text-[9px]", gap: "gap-3" },
  lg: { icon: "h-16", word: "text-5xl", tag: "text-xs", gap: "gap-4" },
};

/*
  variant:
    "default"  - emerald bag + emerald name, for light backgrounds
    "reversed" - gold bag + ivory name, for dark (emerald) backgrounds
  layout: "row" (icon left of name) or "stacked" (icon above name)
*/
export default function Logo({ variant = "default", layout = "row", size = "md", tagline = false, className = "" }) {
  const s = SIZES[size] || SIZES.md;
  const reversed = variant === "reversed";
  const bag = reversed ? BRAND.gold : BRAND.emerald;
  const mark = reversed ? BRAND.emerald : BRAND.gold;
  const wordColor = reversed ? BRAND.ivory : BRAND.emerald;
  const tagColor = reversed ? BRAND.gold : BRAND.goldText;
  const stacked = layout === "stacked";

  return (
    <span className={`inline-flex ${stacked ? "flex-col" : ""} items-center ${s.gap} ${className}`}>
      <BagMark className={`${s.icon} w-auto shrink-0`} bag={bag} mark={mark} />
      <span className={`flex flex-col ${stacked ? "items-center" : ""} leading-none`}>
        <span className={`font-display ${s.word} tracking-[0.14em]`} style={{ color: wordColor, marginRight: "-0.14em" }}>
          ELVORA
        </span>
        {tagline && (
          <span className={`mt-1.5 font-sans ${s.tag} font-medium uppercase tracking-[0.42em]`} style={{ color: tagColor }}>
            Shop the extraordinary
          </span>
        )}
      </span>
    </span>
  );
}
