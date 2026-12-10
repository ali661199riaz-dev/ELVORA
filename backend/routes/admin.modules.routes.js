// More admin modules: products, customers, reviews, coupons, messages, CSV export
const express = require("express");
const { User, Product, Order, Review, Cart, Wishlist, Coupon, CouponUsage, ContactMessage } = require("../models");
const { requireAuth, requireRole } = require("../middleware/auth");
const { BusinessError } = require("../utils/errors");
const { escapeRegex, toObjectId, pageParams, clearCache } = require("../utils/helpers");
const { readProductBody } = require("../utils/productBody");

const router = express.Router();
router.use(requireAuth, requireRole("admin"));

const pageInfo = (total, page, limit) => ({ total, page, pages: Math.max(1, Math.ceil(total / limit)) });

// ---------- Products ----------
router.get("/products", async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 10, 50);
  const filter = {};
  if (req.query.search) filter.title = new RegExp(escapeRegex(req.query.search), "i");
  if (req.query.category) filter.category = String(req.query.category);
  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).select("title category brand price discount stock sellerId images attributes").lean(),
    Product.countDocuments(filter),
  ]);
  const sellers = await User.find({ _id: { $in: items.map((p) => p.sellerId) } }).select("name").lean();
  const names = new Map(sellers.map((s) => [String(s._id), s.name]));
  res.json({ items: items.map((p) => ({ ...p, sellerName: names.get(String(p.sellerId)) || "-" })), ...pageInfo(total, page, limit) });
});

// Admin can add or edit any product (sellerId = the chosen seller, or the admin himself)
router.post("/products", async (req, res) => {
  const data = readProductBody(req.body || {});
  const stock = parseInt(req.body.stock, 10);
  if (!Number.isInteger(stock) || stock < 0) throw new BusinessError("Stock must be 0 or more");
  let sellerId = req.user.id;
  if (req.body.sellerId) {
    const seller = await User.findOne({ _id: toObjectId(req.body.sellerId, "seller id"), role: { $in: ["seller", "admin"] } }).select("_id");
    if (!seller) throw new BusinessError("Seller not found", 404);
    sellerId = seller._id;
  }
  const product = await Product.create({ ...data, stock, sellerId });
  clearCache();
  res.status(201).json({ product });
});

router.put("/products/:id", async (req, res) => {
  const data = readProductBody(req.body || {});
  const product = await Product.findByIdAndUpdate(toObjectId(req.params.id, "product id"), { $set: data }, { returnDocument: "after", runValidators: true });
  if (!product) throw new BusinessError("Product not found", 404);
  clearCache();
  res.json({ product });
});

router.get("/sellers", async (req, res) => {
  const items = await User.find({ role: "seller" }).sort({ name: 1 }).limit(50).select("name").lean();
  res.json({ items });
});

router.put("/products/:id/discount", async (req, res) => {
  const discount = Number((req.body || {}).discount);
  if (!Number.isFinite(discount) || discount < 0 || discount > 100) throw new BusinessError("Discount must be between 0 and 100");
  const p = await Product.findByIdAndUpdate(toObjectId(req.params.id, "product id"), { $set: { discount } }, { returnDocument: "after" });
  if (!p) throw new BusinessError("Product not found", 404);
  clearCache();
  res.json({ product: p });
});

router.delete("/products/:id", async (req, res) => {
  const id = toObjectId(req.params.id, "product id");
  const p = await Product.findByIdAndDelete(id);
  if (!p) throw new BusinessError("Product not found", 404);
  await Promise.all([
    Cart.updateMany({}, { $pull: { items: { productId: id } } }),
    Wishlist.updateMany({}, { $pull: { productIds: id } }),
    Review.deleteMany({ productId: id }),
  ]);
  clearCache();
  res.json({ ok: true });
});

// ---------- Customers and sellers ----------
router.get("/customers", async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 10, 50);
  const filter = { role: req.query.role === "seller" ? "seller" : "customer" };
  if (req.query.search) {
    const rx = new RegExp(escapeRegex(req.query.search), "i");
    filter.$or = [{ name: rx }, { email: rx }];
  }
  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).select("name email role address phone store createdAt").lean(),
    User.countDocuments(filter),
  ]);
  const ids = users.map((u) => u._id);
  const stats = await Order.aggregate([
    { $match: { userId: { $in: ids }, status: { $ne: "cancelled" } } },
    { $group: { _id: "$userId", orders: { $sum: 1 }, spent: { $sum: "$total" } } },
  ]);
  const byId = new Map(stats.map((s) => [String(s._id), s]));
  res.json({
    items: users.map((u) => ({ ...u, orders: (byId.get(String(u._id)) || {}).orders || 0, spent: (byId.get(String(u._id)) || {}).spent || 0 })),
    ...pageInfo(total, page, limit),
  });
});

// ---------- Reviews ----------
router.get("/reviews", async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 10, 50);
  const filter = req.query.maxRating ? { rating: { $lte: Number(req.query.maxRating) } } : {};
  const [reviews, total] = await Promise.all([
    Review.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Review.countDocuments(filter),
  ]);
  const [products, users] = await Promise.all([
    Product.find({ _id: { $in: reviews.map((r) => r.productId) } }).select("title").lean(),
    User.find({ _id: { $in: reviews.map((r) => r.userId) } }).select("name").lean(),
  ]);
  const pn = new Map(products.map((p) => [String(p._id), p.title]));
  const un = new Map(users.map((u) => [String(u._id), u.name]));
  res.json({
    items: reviews.map((r) => ({ id: r._id, rating: r.rating, comment: r.comment, createdAt: r.createdAt, product: pn.get(String(r.productId)) || "-", user: un.get(String(r.userId)) || "-" })),
    ...pageInfo(total, page, limit),
  });
});

router.delete("/reviews/:id", async (req, res) => {
  const r = await Review.findByIdAndDelete(toObjectId(req.params.id, "review id"));
  if (!r) throw new BusinessError("Review not found", 404);
  clearCache();
  res.json({ ok: true });
});

// ---------- Coupons ----------
router.get("/coupons", async (req, res) => {
  res.json({ items: await Coupon.find().sort({ createdAt: -1 }).lean() });
});

function couponBody(b) {
  const code = String(b.code || "").trim().toUpperCase();
  if (!/^[A-Z0-9]{3,20}$/.test(code)) throw new BusinessError("Code must be 3-20 letters or numbers");
  if (!["percent", "fixed"].includes(b.type)) throw new BusinessError("Choose percent or fixed");
  const value = Number(b.value);
  if (!(value >= 1)) throw new BusinessError("Value must be at least 1");
  if (b.type === "percent" && value > 90) throw new BusinessError("Percent can not be more than 90");
  return {
    code, type: b.type, value,
    minOrder: Math.max(0, Number(b.minOrder) || 0),
    maxDiscount: Math.max(0, Number(b.maxDiscount) || 0),
    expiresAt: b.expiresAt ? new Date(b.expiresAt) : null,
    description: String(b.description || "").slice(0, 120),
    active: b.active !== false,
  };
}

router.post("/coupons", async (req, res) => {
  const data = couponBody(req.body || {});
  if (await Coupon.exists({ code: data.code })) throw new BusinessError("This code already exists", 409);
  res.status(201).json({ coupon: await Coupon.create(data) });
});

router.put("/coupons/:id", async (req, res) => {
  const id = toObjectId(req.params.id, "coupon id");
  const body = req.body || {};
  // a simple on/off switch sends only { active }
  const data = Object.keys(body).length === 1 && "active" in body ? { active: !!body.active } : couponBody(body);
  if (data.code && (await Coupon.exists({ code: data.code, _id: { $ne: id } }))) throw new BusinessError("This code already exists", 409);
  const c = await Coupon.findByIdAndUpdate(id, { $set: data }, { returnDocument: "after" });
  if (!c) throw new BusinessError("Coupon not found", 404);
  res.json({ coupon: c });
});

router.delete("/coupons/:id", async (req, res) => {
  const id = toObjectId(req.params.id, "coupon id");
  await Promise.all([Coupon.deleteOne({ _id: id }), CouponUsage.deleteMany({ couponId: id })]);
  res.json({ ok: true });
});

// ---------- Contact messages ----------
router.get("/messages", async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 10, 50);
  const [items, total, unread] = await Promise.all([
    ContactMessage.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    ContactMessage.countDocuments(),
    ContactMessage.countDocuments({ read: false }),
  ]);
  res.json({ items, unread, ...pageInfo(total, page, limit) });
});

router.patch("/messages/:id/read", async (req, res) => {
  await ContactMessage.updateOne({ _id: toObjectId(req.params.id, "message id") }, { $set: { read: true } });
  res.json({ ok: true });
});

router.delete("/messages/:id", async (req, res) => {
  await ContactMessage.deleteOne({ _id: toObjectId(req.params.id, "message id") });
  res.json({ ok: true });
});

// ---------- CSV export of orders (the newest 5000) ----------
router.get("/export/orders.csv", async (req, res) => {
  const orders = await Order.find().sort({ createdAt: -1 }).limit(5000).lean();
  const users = await User.find({ _id: { $in: orders.map((o) => o.userId) } }).select("name email").lean();
  const byId = new Map(users.map((u) => [String(u._id), u]));
  const q = (v) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  const rows = ["Order,Date,Customer,Email,Items,Total,Status,Payment,City"];
  for (const o of orders) {
    const u = byId.get(String(o.userId)) || {};
    rows.push([o._id, new Date(o.createdAt).toISOString().slice(0, 16).replace("T", " "), u.name, u.email,
      o.items.reduce((n, i) => n + i.qty, 0), o.total, o.status, o.paymentMethod, o.shippingAddress && o.shippingAddress.city].map(q).join(","));
  }
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", "attachment; filename=elvora-orders.csv");
  res.send(rows.join("\n"));
});

module.exports = router;
