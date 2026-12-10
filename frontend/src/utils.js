export const money = (n) => "Rs. " + Math.round(Number(n) || 0).toLocaleString("en-PK");

export const shortMoney = (n) => {
  const v = Number(n) || 0;
  if (v >= 1e9) return (v / 1e9).toFixed(1) + "B";
  if (v >= 1e6) return (v / 1e6).toFixed(1) + "M";
  if (v >= 1e3) return (v / 1e3).toFixed(0) + "K";
  return String(v);
};

export const dateText = (d) =>
  d ? new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "";

export const dateTimeText = (d) =>
  d
    ? new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
    : "";

// Colours + emoji used when a product photo is missing
export const CATEGORY_THEME = {
  Electronics: { from: "#0F3D3E", to: "#3F8582", emoji: "📱" },
  Clothing: { from: "#8C6A35", to: "#D9B779", emoji: "👕" },
  Home: { from: "#1F5E5D", to: "#74ADA9", emoji: "🏠" },
  Books: { from: "#6E532E", to: "#C9A15A", emoji: "📚" },
  Beauty: { from: "#0B3233", to: "#A98243", emoji: "💄" },
};

export const TYPE_EMOJI = {
  smartphone: "📱", "wireless-earbuds": "🎧", "smart-watch": "⌚", laptop: "💻", "bluetooth-speaker": "🔊", "power-bank": "🔋",
  "mens-tshirt": "👕", "denim-jeans": "👖", hoodie: "🧥", "running-shoes": "👟", "lawn-suit": "👗", kurta: "🥻",
  "air-fryer": "🍟", "electric-kettle": "☕", "bed-sheet-set": "🛏️", "table-lamp": "💡", "vacuum-cleaner": "🧹", "cookware-set": "🍳",
  novel: "📖", "programming-book": "💻", "self-help-book": "🌱", "kids-story-book": "🧸", cookbook: "🍲", "history-book": "🏛️",
  "face-wash": "🧼", moisturizer: "🧴", perfume: "🌸", shampoo: "🚿", lipstick: "💄", "hair-oil": "💧",
};

export const STATUS_STYLE = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-brand-100 text-brand-700",
  shipped: "bg-accent-100 text-accent-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-100 text-red-800",
};

// Real product photos saved in public/images/products (see images/CREDITS.json).
// Each product type has 1-3 photos: <type>.jpg, <type>-2.jpg, <type>-3.jpg
export const PHOTO_VARIANTS = {
  smartphone: 3, "wireless-earbuds": 3, "smart-watch": 3, laptop: 3, "bluetooth-speaker": 3, "power-bank": 3,
  "mens-tshirt": 3, "denim-jeans": 3, hoodie: 3, "running-shoes": 3, "lawn-suit": 2, kurta: 2,
  "air-fryer": 2, "electric-kettle": 2, "bed-sheet-set": 3, "table-lamp": 3, "vacuum-cleaner": 2, "cookware-set": 3,
  novel: 3, "programming-book": 3, "self-help-book": 2, "kids-story-book": 3, cookbook: 3, "history-book": 3,
  "face-wash": 3, moisturizer: 3, perfume: 3, shampoo: 3, lipstick: 3, "hair-oil": 1,
};

const hashOf = (text) => [...String(text || "")].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7);

const STOCK_PHOTO = /^\/images\/products\/([a-z0-9-]+)\.jpg$/i;

// The list of photos to show for a product.
// Uploaded photos are used as they are. A built-in type photo (/images/products/laptop.jpg) is
// turned into all photos of that type, starting at a different one for each product, so two
// laptops in the shop do not look the same.
export function productPhotos(product) {
  const list = [];
  for (const src of (product && product.images) || []) {
    const m = String(src).match(STOCK_PHOTO);
    const count = m ? PHOTO_VARIANTS[m[1]] : 0;
    if (!count) {
      list.push(src);
      continue;
    }
    const first = hashOf(product.title) % count;
    for (let i = 0; i < count; i++) {
      const n = (first + i) % count;
      list.push("/images/products/" + m[1] + (n === 0 ? "" : "-" + (n + 1)) + ".jpg");
    }
  }
  return [...new Set(list)];
}

// Type key of a built-in photo ("laptop"), used for the icon shown when there is no photo
export const photoType = (product) => {
  const src = product && product.images && product.images[0];
  const m = src && String(src).match(STOCK_PHOTO);
  return m ? m[1] : "";
};
