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
  Accessories: { from: "#3B2F1E", to: "#B8925A", emoji: "⌚" },
  Sports: { from: "#14532D", to: "#4D9A6A", emoji: "🏏" },
  Groceries: { from: "#3F6212", to: "#A3C25B", emoji: "🛒" },
  Furniture: { from: "#5B3A1E", to: "#C08A55", emoji: "🛋️" },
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
// Each product model has 1-3 photos: <type>.jpg, <type>-2.jpg, <type>-3.jpg
export const PHOTO_VARIANTS = {
  "air-fryer": 2, "airpods-max": 1, "american-football": 1, "apple": 1, "apple-airpods": 3, "apple-watch-series-4": 3,
  "asus-zenbook-pro-duo": 3, "attitude-hand-soap": 3, "baseball-glove": 3, "basketball": 1, "bathroom-sink": 3,
  "beats-flex": 1, "bed": 3, "bed-sheet-set": 3, "bedside-table": 3, "black-brown-slipper": 3, "black-handbag": 3,
  "black-sun-glasses": 3, "blue-black-check-shirt": 3, "blue-handbag": 3, "bluetooth-speaker": 3, "boxed-blender": 3,
  "brown-leather-watch": 3, "calvin-klein-heel-shoes": 3, "carbon-steel-wok": 1, "chanel-coco-noir": 3, "ck-one": 3,
  "classic-sun-glasses": 3, "classic-table-lamp": 1, "cookbook": 3, "cooking-oil": 1, "cookware-set": 3,
  "cricket-ball": 1, "cricket-bat": 1, "cricket-helmet": 3, "cricket-wicket": 1, "cucumber": 1, "decoration-swing": 3,
  "dell-xps-13": 3, "denim-jeans": 3, "dior-jadore": 3, "dolce-shine": 3, "eggs": 1, "electric-kettle": 2,
  "electric-stove": 3, "essence-mascara": 1, "eyeshadow-palette": 1, "face-wash": 3, "feather-shuttlecock": 1,
  "football": 1, "frying-pan": 1, "galaxy-tab-s8-plus": 3, "galaxy-tab-white": 3, "golden-shoes-woman": 3,
  "golf-ball": 1, "green-bell-pepper": 1, "green-black-glasses": 3, "green-crystal-earring": 3,
  "green-oval-earring": 3, "gucci-bloom": 3, "hair-oil": 1, "hand-blender": 1, "heshe-leather-bag": 3,
  "history-book": 3, "homepod-mini": 1, "honey-jar": 1, "hoodie": 3, "huawei-matebook-x-pro": 3, "ice-cream": 3,
  "ipad-mini-2021": 3, "iphone-13-pro": 3, "iphone-charger": 2, "iphone-x": 3, "iron-golf": 1, "juice": 1,
  "kids-story-book": 3, "kiwi": 1, "kurta": 2, "laptop": 3, "lawn-suit": 2, "lemon": 1, "lenovo-yoga-920": 3,
  "lipstick": 3, "longines-master": 3, "macbook-pro-14": 3, "magsafe-battery-pack": 2, "man-plaid-shirt": 3,
  "man-short-sleeve-shirt": 3, "men-check-shirt": 3, "mens-tshirt": 3, "microwave-oven": 3, "milk": 1,
  "moisturizer": 3, "nescafe-coffee": 1, "nike-air-jordan-1": 3, "novel": 3, "off-white-sneakers": 3,
  "office-chair": 3, "olay-body-wash": 3, "oppo-a57": 3, "oppo-f19-pro-plus": 3, "perfume": 3, "photo-frame": 1,
  "plant-pot": 3, "potatoes": 1, "powder-canister": 1, "power-bank": 3, "programming-book": 3, "protein-powder": 1,
  "puma-future-rider": 3, "realme-c35": 3, "realme-xt": 3, "red-lipstick": 1, "red-nail-polish": 1, "red-onions": 1,
  "red-shoes": 3, "rice": 1, "rolex-datejust": 3, "rolex-submariner": 3, "running-shoes": 3, "samsung-galaxy-s10": 3,
  "samsung-galaxy-s8": 3, "self-help-book": 2, "shampoo": 3, "showpiece-plant": 3, "silver-pot-glass-cap": 1,
  "smart-watch": 3, "smartphone": 3, "sofa": 3, "strawberry": 1, "sunglasses": 3, "table-lamp": 3, "tennis-ball": 1,
  "tennis-racket": 1, "tropical-earring": 3, "vacuum-cleaner": 2, "vaseline-lotion": 3, "vivo-s1": 3, "vivo-v9": 3,
  "vivo-x21": 3, "volleyball": 1, "watch-gold-women": 3, "water": 1, "white-backpack": 3, "wireless-earbuds": 3,
  "womens-wrist-watch": 3,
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

// Clothing and shoes: the customer must pick a size on the product page
export const needsSize = (product) => Boolean(product && product.attributes && Array.isArray(product.attributes.sizes) && product.attributes.sizes.length);

// Expected delivery window, like big marketplaces show it
export function deliveryWindow(city) {
  const fast = /lahore/i.test(city || "");
  const [a, b] = fast ? [1, 2] : [3, 5];
  const day = (n) => {
    const d = new Date();
    d.setDate(d.getDate() + n);
    return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" });
  };
  return { from: day(a), to: day(b), fast };
}

export const PAYMENT_LABEL = { cod: "Cash on delivery", simulated: "Card (demo)", jazzcash: "JazzCash (demo)", easypaisa: "Easypaisa (demo)" };

// "Size: M · Colour: Blue" for a cart line or order line
export const optionText = (o) => (o ? [o.size && "Size: " + o.size, o.color && "Colour: " + o.color].filter(Boolean).join(" · ") : "");
