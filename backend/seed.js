// Fills the database with realistic demo data.
//   node seed.js                  -> 2000 products, 8000 orders (quick)
// To keep your users and orders and only refresh the catalogue, use upgrade-catalog.js instead.
//   node seed.js 10000 50000      -> the full size from the proposal
// It only EMPTIES the data collections (users, products, orders, ...). The
// validators and indexes that were created earlier stay as they are.
require("dotenv").config({ path: require("path").join(__dirname, ".env"), quiet: true });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { User, Product, Cart, Order, Review, InventoryLog, Alert, StockAudit, Coupon, CouponUsage, Wishlist, ContactMessage, PasswordReset, ProductQuestion } = require("./models");
const { defaultCoupons } = require("./functions/defaultCoupons");
const { finalPrice, orderTotal } = require("./functions/pricing");

const PRODUCT_COUNT = parseInt(process.argv[2], 10) || 2700;
const ORDER_COUNT = parseInt(process.argv[3], 10) || 8000;
const REVIEW_COUNT = Math.round(PRODUCT_COUNT * 2);
const CUSTOMER_COUNT = 500;

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const int = (a, b) => Math.floor(Math.random() * (b - a + 1)) + a;
const daysAgo = (d, extraSeconds = 0) => new Date(Date.now() - d * 86400000 - extraSeconds * 1000);

// Categories, brands, real models and their photos live in catalog.js
const { CATALOG, listing, NEW_SELLERS, demoQuestions } = require("./catalog");

const SELLER_SHOPS = [
  "Gadget Galaxy", "Urban Wear", "Home & Living Store", "Book Nest", "Glow Beauty Shop",
  "Lahore Tech Hub", "Fashion Corner", "Kitchen Kingdom", "Page Turner Books", "Beauty Bazaar",
  ...NEW_SELLERS.map((x) => x.name),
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
    PasswordReset.deleteMany({}), Coupon.deleteMany({}), CouponUsage.deleteMany({}), Wishlist.deleteMany({}), ContactMessage.deleteMany({}), ProductQuestion.deleteMany({}),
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
  const perCategory = new Map();
  for (let i = 0; i < PRODUCT_COUNT; i++) {
    const cat = CATALOG[i % CATALOG.length];
    const n = perCategory.get(cat) || 0;
    perCategory.set(cat, n + 1);
    // the n-th product of each category is the n-th model, so every model is listed
    const { fields, sellerNumber } = listing(cat, n);
    products.push({
      ...fields,
      category: cat.category,
      discount: pick([0, 0, 0, 5, 10, 15, 20, 30]),
      stock: Math.random() < 0.05 ? int(0, 5) : int(10, 200),
      sellerId: sellerByNumber(sellerNumber)._id,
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
      paymentMethod: pick(["cod", "cod", "simulated", "jazzcash", "easypaisa"]),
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

  // ---------- Questions & answers ----------
  await insertInChunks(ProductQuestion, demoQuestions(dbProducts, customers, Math.round(PRODUCT_COUNT * 0.6), daysAgo));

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
