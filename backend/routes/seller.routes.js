const express = require("express");
const { Product, Order, InventoryLog, User, ProductQuestion } = require("../models");
const { requireAuth, requireRole } = require("../middleware/auth");
const { BusinessError } = require("../utils/errors");
const { escapeRegex, toObjectId, pageParams, clearCache } = require("../utils/helpers");
const { restockProduct } = require("../procedures/restockProduct");
const { readProductBody } = require("../utils/productBody");
const { LOW_STOCK_LIMIT } = require("../triggers");

const router = express.Router();
router.use(requireAuth, requireRole("seller"));

// GET /api/seller/questions : customer questions about my products (unanswered first)
router.get("/questions", async (req, res) => {
  const sellerId = toObjectId(req.user.id);
  const products = await Product.find({ sellerId }).select("_id title").lean();
  const titles = new Map(products.map((p) => [String(p._id), p.title]));
  const rows = await ProductQuestion.find({ productId: { $in: products.map((p) => p._id) } })
    .sort({ answeredAt: 1, createdAt: -1 })
    .limit(50)
    .populate("userId", "name")
    .lean();
  res.json({
    unanswered: rows.filter((q) => !q.answer).length,
    items: rows.map((q) => ({
      id: q._id,
      productId: q.productId,
      productTitle: titles.get(String(q.productId)) || "Product",
      question: q.question,
      answer: q.answer || null,
      createdAt: q.createdAt,
      userName: q.userId ? q.userId.name : "Customer",
    })),
  });
});

// GET /api/seller/stats
router.get("/stats", async (req, res) => {
  const sellerId = toObjectId(req.user.id);
  const myProducts = await Product.find({ sellerId }).select("_id stock").lean();
  const ids = myProducts.map((p) => p._id);

  const sales = await Order.aggregate([
    { $match: { status: { $ne: "cancelled" }, "items.productId": { $in: ids } } },
    { $unwind: "$items" },
    { $match: { "items.productId": { $in: ids } } },
    {
      $group: {
        _id: null,
        units: { $sum: "$items.qty" },
        revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } },
      },
    },
  ]).option({ allowDiskUse: true });

  const recent = await InventoryLog.find({ sellerId }).sort({ date: -1 }).limit(8).lean();
  const titles = await Product.find({ _id: { $in: recent.map((r) => r.productId) } }).select("title").lean();
  const titleById = new Map(titles.map((t) => [String(t._id), t.title]));

  res.json({
    products: myProducts.length,
    lowStock: myProducts.filter((p) => p.stock <= LOW_STOCK_LIMIT).length,
    unitsSold: sales[0] ? sales[0].units : 0,
    revenue: sales[0] ? sales[0].revenue : 0,
    recentActivity: recent.map((r) => ({
      id: r._id,
      title: titleById.get(String(r.productId)) || "Product",
      change: r.change,
      reason: r.reason,
      date: r.date,
    })),
  });
});

// GET /api/seller/products?search=&page=
router.get("/products", async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 10, 50);
  const filter = { sellerId: req.user.id };
  if (req.query.search) filter.title = new RegExp(escapeRegex(String(req.query.search)), "i");
  if (req.query.lowStock === "true") filter.stock = { $lte: LOW_STOCK_LIMIT };

  const [items, total] = await Promise.all([
    Product.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
});

// POST /api/seller/products
router.post("/products", async (req, res) => {
  const data = readProductBody(req.body || {});
  const stock = parseInt(req.body.stock, 10);
  if (!Number.isInteger(stock) || stock < 0) throw new BusinessError("Stock must be 0 or more");
  const product = await Product.create({ ...data, stock, sellerId: req.user.id });
  clearCache();
  res.status(201).json({ product });
});

// PUT /api/seller/products/:id   (only YOUR product; stock changes use the restock procedure)
router.put("/products/:id", async (req, res) => {
  const data = readProductBody(req.body || {});
  const product = await Product.findOneAndUpdate(
    { _id: toObjectId(req.params.id, "product id"), sellerId: req.user.id },
    { $set: data },
    { returnDocument: "after", runValidators: true }
  );
  if (!product) throw new BusinessError("Product not found in your shop", 404);
  clearCache();
  res.json({ product });
});

// POST /api/seller/products/:id/restock  { qty }  -> "restockProduct" procedure
router.post("/products/:id/restock", async (req, res) => {
  const product = await restockProduct(
    req.user.id,
    toObjectId(req.params.id, "product id"),
    parseInt(req.body.qty, 10)
  );
  clearCache();
  res.json({ product });
});

// GET /api/seller/orders : orders that contain MY products (only my items are shown)
router.get("/orders", async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 10, 30);
  const ids = (await Product.find({ sellerId: req.user.id }).select("_id").lean()).map((p) => p._id);
  const filter = { "items.productId": { $in: ids } };
  const mine = new Set(ids.map(String));
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);
  const buyers = await User.find({ _id: { $in: orders.map((o) => o.userId) } }).select("name").lean();
  const names = new Map(buyers.map((u) => [String(u._id), u.name]));
  res.json({
    items: orders.map((o) => {
      const items = o.items.filter((i) => mine.has(String(i.productId)));
      return {
        _id: o._id,
        createdAt: o.createdAt,
        status: o.status,
        customer: names.get(String(o.userId)) || "-",
        city: o.shippingAddress && o.shippingAddress.city,
        items,
        total: items.reduce((sum, i) => sum + i.qty * i.price, 0),
      };
    }),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  });
});

module.exports = router;
