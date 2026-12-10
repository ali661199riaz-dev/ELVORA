// Fills the database with realistic demo data.
//   node seed.js                  -> 2000 products, 8000 orders (quick)
//   node seed.js 10000 50000      -> the full size from the proposal
// It only EMPTIES the data collections (users, products, orders, ...). The
// validators and indexes that were created earlier stay as they are.
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { User, Product, Cart, Order, Review, InventoryLog, Alert, StockAudit, Coupon, CouponUsage, Wishlist, ContactMessage, PasswordReset } = require("./models");
const { defaultCoupons } = require("./functions/defaultCoupons");
const { finalPrice, orderTotal } = require("./functions/pricing");

const PRODUCT_COUNT = parseInt(process.argv[2], 10) || 2000;
const ORDER_COUNT = parseInt(process.argv[3], 10) || 8000;
const REVIEW_COUNT = Math.round(PRODUCT_COUNT * 2);
const CUSTOMER_COUNT = 500;

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const int = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const roundTo = (n, step) => Math.max(step, Math.round(n / step) * step);
const daysAgo = (d, extraSeconds = 0) => new Date(Date.now() - d * 86400000 - extraSeconds * 1000);

const COLORS = ["Black", "White", "Blue", "Red", "Green", "Grey", "Navy", "Beige"];
const SIZES = ["S", "M", "L", "XL"];

// -------- Catalogue: 5 categories x 6 product types (30 image names) --------
const CATALOG = [
  {
    category: "Electronics",
    sellers: [1, 6],
    brands: ["Zenix", "Novatech", "Aurora", "Pixelon", "Voltra"],
    types: [
      { type: "Smartphone", key: "smartphone", price: [22000, 190000], step: 500, variants: ["Pro", "Lite", "Plus", "Max", "Neo"],
        attrs: () => ({ ram: pick(["4GB", "6GB", "8GB", "12GB"]), storage: pick(["64GB", "128GB", "256GB", "512GB"]), color: pick(COLORS), warranty: "1 year" }) },
      { type: "Wireless Earbuds", key: "wireless-earbuds", price: [2500, 22000], step: 100, variants: ["Buds", "Air", "Pods", "Sport"],
        attrs: () => ({ battery: pick(["20 hours", "24 hours", "30 hours"]), noiseCancelling: pick(["Yes", "No"]), color: pick(COLORS) }) },
      { type: "Smart Watch", key: "smart-watch", price: [6000, 60000], step: 500, variants: ["Fit", "Active", "Pro", "Classic"],
        attrs: () => ({ display: pick(["1.4 inch", "1.6 inch", "1.8 inch"]), waterResistant: "Yes", color: pick(COLORS) }) },
      { type: "Laptop", key: "laptop", price: [65000, 420000], step: 1000, variants: ["Book", "Slim", "Gaming", "Studio"],
        attrs: () => ({ processor: pick(["Core i3", "Core i5", "Core i7", "Ryzen 5", "Ryzen 7"]), ram: pick(["8GB", "16GB", "32GB"]), storage: pick(["256GB SSD", "512GB SSD", "1TB SSD"]) }) },
      { type: "Bluetooth Speaker", key: "bluetooth-speaker", price: [3000, 35000], step: 100, variants: ["Boom", "Mini", "Bass", "Go"],
        attrs: () => ({ power: pick(["10W", "20W", "40W"]), battery: pick(["8 hours", "12 hours", "20 hours"]), color: pick(COLORS) }) },
      { type: "Power Bank", key: "power-bank", price: [2000, 12000], step: 100, variants: ["Charge", "Slim", "Turbo", "Max"],
        attrs: () => ({ capacity: pick(["10000mAh", "20000mAh", "30000mAh"]), ports: pick(["2", "3"]), color: pick(COLORS) }) },
    ],
  },
  {
    category: "Clothing",
    sellers: [2, 7],
    brands: ["Breeze", "Urban Thread", "Loom & Co", "Nawab", "Kappa Lane"],
    types: [
      { type: "T-Shirt", key: "mens-tshirt", price: [900, 4500], step: 50, variants: ["Classic", "Essential", "Graphic", "Polo"],
        attrs: () => ({ size: pick(SIZES), color: pick(COLORS), fabric: "Cotton" }) },
      { type: "Denim Jeans", key: "denim-jeans", price: [2500, 9000], step: 50, variants: ["Slim Fit", "Straight", "Relaxed", "Skinny"],
        attrs: () => ({ size: pick(["30", "32", "34", "36"]), color: pick(["Blue", "Black", "Grey"]), fabric: "Denim" }) },
      { type: "Hoodie", key: "hoodie", price: [2500, 9500], step: 50, variants: ["Zip", "Fleece", "Oversized", "Classic"],
        attrs: () => ({ size: pick(SIZES), color: pick(COLORS), fabric: "Fleece" }) },
      { type: "Running Shoes", key: "running-shoes", price: [4500, 24000], step: 100, variants: ["Runner", "Sprint", "Cloud", "Trail"],
        attrs: () => ({ size: pick(["40", "41", "42", "43", "44"]), color: pick(COLORS), sole: pick(["Foam", "Rubber"]) }) },
      { type: "Lawn Suit", key: "lawn-suit", price: [3500, 16000], step: 100, variants: ["Printed", "Embroidered", "Classic", "Festive"],
        attrs: () => ({ pieces: pick(["2 piece", "3 piece"]), color: pick(COLORS), fabric: "Lawn" }) },
      { type: "Kurta", key: "kurta", price: [1800, 8500], step: 50, variants: ["Cotton", "Linen", "Embroidered", "Casual"],
        attrs: () => ({ size: pick(SIZES), color: pick(COLORS), fabric: pick(["Cotton", "Linen"]) }) },
    ],
  },
  {
    category: "Home",
    sellers: [3, 8],
    brands: ["Hearth", "Casalux", "Dawn Home", "Kitchenly", "Nestwell"],
    types: [
      { type: "Air Fryer", key: "air-fryer", price: [12000, 48000], step: 500, variants: ["Crisp", "Digital", "Family", "Compact"],
        attrs: () => ({ capacity: pick(["3.5L", "5L", "7L"]), power: pick(["1300W", "1500W", "1800W"]), color: pick(["Black", "Silver"]) }) },
      { type: "Electric Kettle", key: "electric-kettle", price: [2500, 9000], step: 100, variants: ["Steel", "Quick", "Glass", "Classic"],
        attrs: () => ({ capacity: pick(["1.5L", "1.8L", "2L"]), material: pick(["Steel", "Glass"]), power: "1800W" }) },
      { type: "Bed Sheet Set", key: "bed-sheet-set", price: [2800, 14000], step: 100, variants: ["Cotton", "Luxury", "Floral", "Plain"],
        attrs: () => ({ size: pick(["Single", "Double", "King"]), pieces: "3 piece", color: pick(COLORS) }) },
      { type: "Table Lamp", key: "table-lamp", price: [1800, 9500], step: 50, variants: ["Modern", "Classic", "Touch", "Reading"],
        attrs: () => ({ bulb: "LED", height: pick(["35cm", "45cm", "55cm"]), color: pick(["White", "Black", "Wood"]) }) },
      { type: "Vacuum Cleaner", key: "vacuum-cleaner", price: [9000, 55000], step: 500, variants: ["Turbo", "Cordless", "Compact", "Power"],
        attrs: () => ({ power: pick(["1200W", "1600W", "2000W"]), type: pick(["Corded", "Cordless"]), capacity: pick(["1.5L", "2L"]) }) },
      { type: "Cookware Set", key: "cookware-set", price: [6500, 30000], step: 100, variants: ["Nonstick", "Steel", "Granite", "Pro"],
        attrs: () => ({ pieces: pick(["7 piece", "10 piece", "12 piece"]), material: pick(["Nonstick", "Stainless Steel"]), dishwasherSafe: "Yes" }) },
    ],
  },
  {
    category: "Books",
    sellers: [4, 9],
    brands: ["Paper Leaf", "Open Page", "Quill House", "Bookmark Press"],
    titles: true,
    types: [
      { type: "Novel", key: "novel", price: [600, 2200], step: 10, attrs: () => ({ genre: pick(["Fiction", "Mystery", "Romance", "Thriller"]), pages: int(180, 520), language: "English" }) },
      { type: "Programming Book", key: "programming-book", price: [1800, 6500], step: 50, attrs: () => ({ topic: pick(["JavaScript", "Python", "Databases", "Web Development"]), pages: int(250, 800), language: "English" }) },
      { type: "Self-Help Book", key: "self-help-book", price: [800, 2800], step: 10, attrs: () => ({ topic: pick(["Habits", "Focus", "Money", "Leadership"]), pages: int(160, 400), language: "English" }) },
      { type: "Kids Story Book", key: "kids-story-book", price: [400, 1800], step: 10, attrs: () => ({ age: pick(["3-5 years", "6-8 years", "9-12 years"]), pages: int(24, 120), language: pick(["English", "Urdu"]) }) },
      { type: "Cookbook", key: "cookbook", price: [1200, 4200], step: 50, attrs: () => ({ cuisine: pick(["Pakistani", "Italian", "Chinese", "Desserts"]), pages: int(120, 360), language: "English" }) },
      { type: "History Book", key: "history-book", price: [1200, 4800], step: 50, attrs: () => ({ topic: pick(["South Asia", "World History", "Ancient Rome", "Mughal Empire"]), pages: int(250, 700), language: "English" }) },
    ],
  },
  {
    category: "Beauty",
    sellers: [5, 10],
    brands: ["Glowra", "Petal & Pine", "Velvet Skin", "Aura Botanics", "Lumi"],
    types: [
      { type: "Face Wash", key: "face-wash", price: [500, 2200], step: 10, variants: ["Fresh", "Clear", "Aloe", "Charcoal"],
        attrs: () => ({ volume: pick(["100ml", "150ml", "200ml"]), skinType: pick(["Oily", "Dry", "All skin types"]) }) },
      { type: "Moisturizer", key: "moisturizer", price: [800, 4500], step: 10, variants: ["Hydra", "Glow", "Daily", "Night"],
        attrs: () => ({ volume: pick(["50ml", "100ml"]), spf: pick(["None", "SPF 15", "SPF 30"]), skinType: pick(["Dry", "Normal", "All skin types"]) }) },
      { type: "Perfume", key: "perfume", price: [1800, 18000], step: 100, variants: ["Noir", "Rose", "Oud", "Fresh"],
        attrs: () => ({ volume: pick(["50ml", "100ml"]), fragrance: pick(["Floral", "Woody", "Citrus", "Oriental"]), for: pick(["Men", "Women", "Unisex"]) }) },
      { type: "Shampoo", key: "shampoo", price: [450, 2400], step: 10, variants: ["Silk", "Repair", "Anti-Dandruff", "Volume"],
        attrs: () => ({ volume: pick(["200ml", "400ml", "650ml"]), hairType: pick(["Dry", "Oily", "All hair types"]) }) },
      { type: "Lipstick", key: "lipstick", price: [700, 3800], step: 10, variants: ["Matte", "Velvet", "Gloss", "Satin"],
        attrs: () => ({ shade: pick(["Rose", "Nude", "Berry", "Coral", "Red"]), finish: pick(["Matte", "Satin", "Gloss"]) }) },
      { type: "Hair Oil", key: "hair-oil", price: [400, 2200], step: 10, variants: ["Almond", "Coconut", "Argan", "Herbal"],
        attrs: () => ({ volume: pick(["100ml", "200ml", "300ml"]), ingredient: pick(["Almond", "Coconut", "Argan", "Amla"]) }) },
    ],
  },
];

const BOOK_ADJ = ["The Silent", "Midnight", "The Last", "Golden", "Hidden", "Broken", "Endless", "The Forgotten", "Crimson", "Quiet"];
const BOOK_NOUN = ["River", "Garden", "Promise", "Window", "Journey", "Letter", "Mountain", "Secret", "Harbor", "Season"];

const SELLER_SHOPS = [
  "Gadget Galaxy", "Urban Wear", "Home & Living Store", "Book Nest", "Glow Beauty Shop",
  "Lahore Tech Hub", "Fashion Corner", "Kitchen Kingdom", "Page Turner Books", "Beauty Bazaar",
];

const FIRST = ["Ali", "Ahmed", "Hassan", "Usman", "Bilal", "Hamza", "Zain", "Saad", "Faisal", "Imran", "Asad", "Fatima", "Ayesha", "Sana", "Hira", "Maryam", "Noor", "Zainab", "Iqra", "Hania"];
const LAST = ["Khan", "Malik", "Ahmed", "Butt", "Sheikh", "Raza", "Qureshi", "Chaudhry", "Siddiqui", "Hussain", "Iqbal", "Mirza"];
const CITIES = ["Lahore", "Karachi", "Islamabad", "Rawalpindi", "Faisalabad", "Multan", "Peshawar", "Quetta"];

const COMMENTS = {
  5: ["Excellent quality, totally worth it.", "Arrived early and exactly as described.", "Very happy with this purchase.", "Highly recommended!"],
  4: ["Good product for the price.", "Nice quality, delivery was quick.", "Works well, would buy again."],
  3: ["It is okay, nothing special.", "Average quality for this price.", "Decent, but packaging could be better."],
  2: ["Not as good as the pictures.", "Quality is below expectations."],
  1: ["Very disappointed with this product.", "Did not work as described."],
};

function weightedStatus() {
  const r = Math.random();
  if (r < 0.58) return "delivered";
  if (r < 0.7) return "shipped";
  if (r < 0.82) return "confirmed";
  if (r < 0.88) return "pending";
  return "cancelled";
}

function weightedRating() {
  const r = Math.random();
  if (r < 0.45) return 5;
  if (r < 0.75) return 4;
  if (r < 0.88) return 3;
  if (r < 0.95) return 2;
  return 1;
}

async function insertInChunks(Model, docs, size = 2000) {
  for (let i = 0; i < docs.length; i += size) {
    await Model.insertMany(docs.slice(i, i + size), { ordered: false });
    process.stdout.write("\r  " + Model.modelName + ": " + Math.min(i + size, docs.length) + " / " + docs.length + "   ");
  }
  process.stdout.write("\n");
}

(async () => {
  console.time("Seed time");
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected. Clearing old data...");
  await Promise.all([
    Order.deleteMany({}), Review.deleteMany({}), Product.deleteMany({}), User.deleteMany({}),
    Cart.deleteMany({}), InventoryLog.deleteMany({}), Alert.deleteMany({}), StockAudit.deleteMany({}),
    PasswordReset.deleteMany({}), Coupon.deleteMany({}), CouponUsage.deleteMany({}), Wishlist.deleteMany({}), ContactMessage.deleteMany({}),
  ]);

  // ---------- Users ----------
  const passwordHash = await bcrypt.hash("Password123", 10); // same demo password for everyone
  const users = [
    { name: "ELVORA Admin", email: "admin@elvora.test", passwordHash, role: "admin",
      address: { street: "1 Admin Road", city: "Lahore", country: "Pakistan" }, createdAt: daysAgo(400) },
  ];
  SELLER_SHOPS.forEach((shop, i) =>
    users.push({ name: shop, email: "seller" + (i + 1) + "@elvora.test", passwordHash, role: "seller",
      store: { name: shop, description: "Trusted ELVORA seller since " + new Date(daysAgo(380)).getFullYear() },
      phone: "0300-" + String(1000000 + i * 137).slice(0, 7),
      address: { street: (i + 1) + " Market Road", city: pick(CITIES), country: "Pakistan" }, createdAt: daysAgo(380) })
  );
  for (let i = 1; i <= CUSTOMER_COUNT; i++) {
    users.push({
      name: pick(FIRST) + " " + pick(LAST),
      email: "customer" + i + "@elvora.test",
      passwordHash,
      role: "customer",
      address: { street: int(1, 99) + " " + pick(["Main Street", "Garden Road", "Canal View", "Model Town", "Park Avenue"]), city: pick(CITIES), country: "Pakistan" },
      createdAt: daysAgo(int(1, 360)),
    });
  }
  await insertInChunks(User, users);
  const sellers = await User.find({ role: "seller" }).sort({ email: 1 }).lean();
  const sellerByNumber = (n) => sellers.find((s) => s.email === "seller" + n + "@elvora.test");
  const customers = await User.find({ role: "customer" }).lean();

  // ---------- Products ----------
  const products = [];
  for (let i = 0; i < PRODUCT_COUNT; i++) {
    const cat = CATALOG[i % CATALOG.length];
    const t = pick(cat.types);
    const brand = pick(cat.brands);
    const title = cat.titles
      ? pick(BOOK_ADJ) + " " + pick(BOOK_NOUN)
      : brand + " " + t.type + " " + pick(t.variants) + " " + int(1, 30);
    products.push({
      title,
      category: cat.category,
      brand,
      price: roundTo(int(t.price[0], t.price[1]), t.step),
      discount: pick([0, 0, 0, 5, 10, 15, 20, 30]),
      stock: Math.random() < 0.05 ? int(0, 5) : int(10, 200),
      attributes: { type: t.type, ...t.attrs() },
      images: ["/images/products/" + t.key + ".jpg"],
      sellerId: sellerByNumber(pick(cat.sellers))._id,
      createdAt: daysAgo(int(0, 300), int(0, 86399)),
    });
  }
  await insertInChunks(Product, products);
  const dbProducts = await Product.find().select("title price discount").lean();

  // ---------- Orders (items embedded, price snapshot) ----------
  const orders = [];
  for (let i = 0; i < ORDER_COUNT; i++) {
    const customer = pick(customers);
    const items = [];
    const used = new Set();
    const lines = int(1, 3);
    for (let k = 0; k < lines; k++) {
      const p = pick(dbProducts);
      if (used.has(String(p._id))) continue;
      used.add(String(p._id));
      items.push({ productId: p._id, title: p.title, qty: int(1, 3), price: finalPrice(p.price, p.discount) });
    }
    orders.push({
      userId: customer._id,
      items,
      total: orderTotal(items),
      status: weightedStatus(),
      shippingAddress: customer.address,
      paymentMethod: pick(["cod", "simulated"]),
      createdAt: daysAgo(int(0, 364), int(0, 86399)),
    });
  }
  await insertInChunks(Order, orders);

  // ---------- Reviews (one per customer and product) ----------
  const seen = new Set();
  const reviews = [];
  let guard = 0;
  while (reviews.length < REVIEW_COUNT && guard++ < REVIEW_COUNT * 5) {
    const p = pick(dbProducts);
    const u = pick(customers);
    const key = p._id + "|" + u._id;
    if (seen.has(key)) continue;
    seen.add(key);
    const rating = weightedRating();
    reviews.push({ productId: p._id, userId: u._id, rating, comment: pick(COMMENTS[rating]), createdAt: daysAgo(int(0, 300)) });
  }
  await insertInChunks(Review, reviews);

  // ---------- Coupons ----------
  await Coupon.insertMany(defaultCoupons());

  console.log("\nDone:");
  console.log("  Users   :", await User.countDocuments());
  console.log("  Products:", await Product.countDocuments());
  console.log("  Orders  :", await Order.countDocuments());
  console.log("  Reviews :", await Review.countDocuments());
  console.log("  Coupons : WELCOME10, SAVE500, ELVORA20 (OLD2020 is expired)");
  console.log("\nDemo logins (password for all: Password123)");
  console.log("  admin@elvora.test | seller1@elvora.test | customer1@elvora.test");
  console.timeEnd("Seed time");
  await mongoose.disconnect();
})().catch((e) => {
  console.error("\nSeed failed:", e.message);
  process.exit(1);
});
