// ---------------------------------------------------------------
// Upgrades an EXISTING database to the new catalogue WITHOUT deleting anything:
//   * users, orders, reviews, carts, wishlists and stock levels are kept
//   * every product gets a real brand + model name, its own photos, and one of
//     the 9 categories (4 new ones: Accessories, Sports, Groceries, Furniture)
//   * order lines are renamed to match their product
//   * 4 new demo sellers and some demo product questions are added
// Products that have photos uploaded by a seller are left exactly as they are.
//   node upgrade-catalog.js
// ---------------------------------------------------------------
require("dotenv").config({ path: require("path").join(__dirname, ".env"), quiet: true });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const { User, Product, Order, ProductQuestion } = require("./models");
const { CATALOG, makeProductFields, NEW_SELLERS, demoQuestions, pick } = require("./catalog");

const daysAgo = (d) => new Date(Date.now() - d * 86400000);

(async () => {
  await mongoose.connect(process.env.MONGO_URI);

  // 1. New sellers for the new categories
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

  // 2. Products
  const products = await Product.find({}, { _id: 1, images: 1 }).sort({ _id: 1 }).lean();
  const productOps = [];
  const orderOps = [];
  let kept = 0;
  products.forEach((p, i) => {
    if ((p.images || []).some((src) => String(src).startsWith("/uploads/"))) { kept++; return; }
    const cat = CATALOG[i % CATALOG.length];
    const fields = makeProductFields(cat, pick(cat.types));
    productOps.push({
      updateOne: { filter: { _id: p._id }, update: { $set: { ...fields, category: cat.category, sellerId: seller.get(pick(cat.sellers)) } } },
    });
    orderOps.push({
      updateMany: { filter: { "items.productId": p._id }, update: { $set: { "items.$[e].title": fields.title } }, arrayFilters: [{ "e.productId": p._id }] },
    });
  });
  for (let i = 0; i < productOps.length; i += 500) await Product.bulkWrite(productOps.slice(i, i + 500), { ordered: false });
  console.log("Products upgraded:", productOps.length, "(kept with uploaded photos:", kept + ")");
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
  await mongoose.disconnect();
})().catch((e) => {
  console.error("Upgrade failed:", e.message);
  process.exit(1);
});
