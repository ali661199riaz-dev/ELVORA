// ---------------------------------------------------------------
// Upgrades an EXISTING database to the full catalogue WITHOUT deleting anything:
//   * users, orders, reviews, carts, wishlists and stock levels are kept
//   * every product gets a real brand + model, and EVERY model in catalog.js
//     appears in the shop (all iPhones, all MacBooks, ...); new products are
//     added where a category needs more room
//   * each product is sold by a specialist store (16 new seller accounts)
//   * order lines are renamed to match their product
// Products that have photos uploaded by a seller are left exactly as they are.
//   node upgrade-catalog.js
// ---------------------------------------------------------------
require("dotenv").config({ path: require("path").join(__dirname, ".env"), quiet: true });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { User, Product, Order, ProductQuestion } = require("./models");
const { CATALOG, listing, listingsOf, NEW_SELLERS, demoQuestions, pick, int } = require("./catalog");

const daysAgo = (d) => new Date(Date.now() - d * 86400000);

// How many products each category should have (at least one of every model)
const TARGET = { Electronics: 600, Clothing: 360, Home: 240, Books: 220, Beauty: 260, Accessories: 220, Sports: 200, Groceries: 200, Furniture: 120 };

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // 1. Seller stores
  const passwordHash = await bcrypt.hash("Password123", 10);
  for (const s of NEW_SELLERS) {
    const email = "seller" + s.n + "@elvora.test";
    if (await User.exists({ email })) continue;
    await User.create({
      name: s.name, email, passwordHash, role: "seller", phone: "0301-" + (2000000 + s.n * 911),
      store: { name: s.name, description: "Trusted ELVORA seller since " + new Date(daysAgo(380)).getFullYear() },
      address: { street: s.n + " Market Road", city: s.city, country: "Pakistan" }, createdAt: daysAgo(380),
    });
  }
  const seller = new Map();
  for (const u of await User.find({ email: /^seller\d+@elvora\.test$/ }).lean()) seller.set(Number(u.email.match(/\d+/)[0]), u._id);

  // 2. Re-use existing products, category by category
  const products = await Product.find({}, { _id: 1, images: 1 }).sort({ _id: 1 }).lean();
  const free = products.filter((p) => !(p.images || []).some((src) => String(src).startsWith("/uploads/")));
  const kept = products.length - free.length;
  const productOps = [];
  const orderOps = [];
  const inserts = [];
  let next = 0;
  for (const cat of CATALOG) {
    const target = Math.max(TARGET[cat.category] || 200, listingsOf(cat).length);
    for (let n = 0; n < target; n++) {
      const { fields, sellerNumber } = listing(cat, n);
      const doc = { ...fields, category: cat.category, sellerId: seller.get(sellerNumber) };
      const p = free[next++];
      if (p) {
        productOps.push({ updateOne: { filter: { _id: p._id }, update: { $set: doc } } });
        orderOps.push({
          updateMany: { filter: { "items.productId": p._id }, update: { $set: { "items.$[e].title": fields.title } }, arrayFilters: [{ "e.productId": p._id }] },
        });
      } else {
        inserts.push({
          ...doc,
          discount: pick([0, 0, 0, 5, 10, 15, 20, 30]),
          stock: Math.random() < 0.05 ? int(0, 5) : int(10, 200),
          createdAt: daysAgo(int(0, 300)),
        });
      }
    }
  }
  // Products left over (if the database had more than all the targets) keep a fair share too
  while (next < free.length) {
    const cat = CATALOG[next % CATALOG.length];
    const { fields, sellerNumber } = listing(cat, int(0, 10000));
    productOps.push({ updateOne: { filter: { _id: free[next]._id }, update: { $set: { ...fields, category: cat.category, sellerId: seller.get(sellerNumber) } } } });
    next++;
  }

  for (let i = 0; i < productOps.length; i += 500) await Product.bulkWrite(productOps.slice(i, i + 500), { ordered: false });
  for (let i = 0; i < inserts.length; i += 500) await Product.insertMany(inserts.slice(i, i + 500), { ordered: false });
  console.log("Products upgraded:", productOps.length, "| new:", inserts.length, "| kept with uploaded photos:", kept);
  for (let i = 0; i < orderOps.length; i += 500) await Order.bulkWrite(orderOps.slice(i, i + 500), { ordered: false });
  console.log("Order lines renamed to match.");

  // 3. Demo questions (only once)
  if ((await ProductQuestion.estimatedDocumentCount()) === 0) {
    const all = await Product.find({}, { _id: 1 }).lean();
    const customers = await User.find({ role: "customer", email: /@elvora\.test$/ }, { _id: 1 }).lean();
    await ProductQuestion.insertMany(demoQuestions(all, customers, Math.round(all.length * 0.6), daysAgo));
  }
  console.log("Questions:", await ProductQuestion.countDocuments());
  console.log("By category:", (await Product.aggregate([{ $group: { _id: "$category", n: { $sum: 1 } } }, { $sort: { _id: 1 } }])).map((c) => c._id + " " + c.n).join(", "));
  console.log("Stores:", seller.size);
  await mongoose.disconnect();
})().catch((e) => {
  console.error("Upgrade failed:", e.message);
  process.exit(1);
});
