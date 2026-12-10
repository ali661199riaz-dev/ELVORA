const express = require("express");
const { User, Product, Order, Review, InventoryLog, Alert, StockAudit } = require("../models");
const { requireAuth, requireRole } = require("../middleware/auth");
const { BusinessError } = require("../utils/errors");
const { toObjectId, pageParams, cached, clearCache } = require("../utils/helpers");
const { cancelOrder } = require("../procedures/cancelOrder");
const { LOW_STOCK_LIMIT } = require("../triggers");

const router = express.Router();
router.use(requireAuth, requireRole("admin"));

const NOT_CANCELLED = { status: { $ne: "cancelled" } };
const TTL = 60_000; // heavy reports are cached for one minute

// GET /api/admin/summary
router.get("/summary", async (req, res) => {
  const data = await cached("admin-summary", TTL, async () => {
    const [users, products, orders, revenue, lowStock, outOfStock] = await Promise.all([
      User.countDocuments(),
      Product.countDocuments(),
      Order.countDocuments(),
      Order.aggregate([{ $match: NOT_CANCELLED }, { $group: { _id: null, total: { $sum: "$total" } } }]),
      Product.countDocuments({ stock: { $lte: LOW_STOCK_LIMIT, $gt: 0 } }),
      Product.countDocuments({ stock: 0 }),
    ]);
    return { users, products, orders, revenue: revenue[0] ? revenue[0].total : 0, lowStock, outOfStock };
  });
  res.json(data);
});

// REPORT 1: top selling products (units and revenue)
router.get("/reports/top-products", async (req, res) => {
  const rows = await cached("rep-top-products", TTL, () =>
    Order.aggregate([
      { $match: NOT_CANCELLED },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productId",
          title: { $first: "$items.title" },
          units: { $sum: "$items.qty" },
          revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } },
        },
      },
      { $sort: { units: -1, revenue: -1 } },
      { $limit: 10 },
    ]).option({ allowDiskUse: true })
  );
  res.json({ items: rows });
});

// REPORT 2: monthly sales (last 12 months)
router.get("/reports/monthly-sales", async (req, res) => {
  const rows = await cached("rep-monthly", TTL, () =>
    Order.aggregate([
      { $match: NOT_CANCELLED },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } },
          orders: { $sum: 1 },
          revenue: { $sum: "$total" },
        },
      },
      { $sort: { _id: -1 } },
      { $limit: 12 },
      { $sort: { _id: 1 } },
    ])
  );
  res.json({ items: rows.map((r) => ({ month: r._id, orders: r.orders, revenue: r.revenue })) });
});

// REPORT 3: sales by category ($lookup joins the product to find its category)
router.get("/reports/sales-by-category", async (req, res) => {
  const rows = await cached("rep-category", TTL, () =>
    Order.aggregate([
      { $match: NOT_CANCELLED },
      { $unwind: "$items" },
      { $lookup: { from: "products", localField: "items.productId", foreignField: "_id", as: "p" } },
      { $unwind: "$p" },
      {
        $group: {
          _id: "$p.category",
          units: { $sum: "$items.qty" },
          revenue: { $sum: { $multiply: ["$items.qty", "$items.price"] } },
        },
      },
      { $sort: { revenue: -1 } },
    ]).option({ allowDiskUse: true })
  );
  res.json({ items: rows.map((r) => ({ category: r._id, units: r.units, revenue: r.revenue })) });
});

// REPORT 4: low stock products
router.get("/reports/low-stock", async (req, res) => {
  const items = await Product.find({ stock: { $lte: LOW_STOCK_LIMIT } })
    .sort({ stock: 1, _id: 1 })
    .limit(15)
    .select("title category stock images")
    .lean();
  res.json({ items });
});

// REPORT 5: best rated products (at least 3 reviews)
router.get("/reports/top-rated", async (req, res) => {
  const rows = await cached("rep-top-rated", TTL, async () => {
    const top = await Review.aggregate([
      { $group: { _id: "$productId", avg: { $avg: "$rating" }, reviews: { $sum: 1 } } },
      { $match: { reviews: { $gte: 3 } } },
      { $sort: { avg: -1, reviews: -1 } },
      { $limit: 10 },
    ]);
    const products = await Product.find({ _id: { $in: top.map((t) => t._id) } }).select("title").lean();
    const titleById = new Map(products.map((p) => [String(p._id), p.title]));
    return top.map((t) => ({
      id: t._id,
      title: titleById.get(String(t._id)) || "Product",
      rating: Math.round(t.avg * 100) / 100,
      reviews: t.reviews,
    }));
  });
  res.json({ items: rows });
});

// Activity written by the triggers and procedures
router.get("/alerts", async (req, res) => {
  res.json({ items: await Alert.find().sort({ createdAt: -1 }).limit(15).lean() });
});

router.get("/stock-audit", async (req, res) => {
  res.json({ items: await StockAudit.find().sort({ at: -1 }).limit(15).lean() });
});

router.get("/inventory-log", async (req, res) => {
  const rows = await InventoryLog.find().sort({ date: -1 }).limit(15).lean();
  const products = await Product.find({ _id: { $in: rows.map((r) => r.productId) } }).select("title").lean();
  const titleById = new Map(products.map((p) => [String(p._id), p.title]));
  res.json({
    items: rows.map((r) => ({
      id: r._id,
      title: titleById.get(String(r.productId)) || "Product",
      change: r.change,
      reason: r.reason,
      date: r.date,
    })),
  });
});

// Order management
router.get("/orders", async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 10, 50);
  const filter = {};
  if (typeof req.query.status === "string" && req.query.status) filter.status = req.query.status;
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).populate("userId", "name email").lean(),
    Order.countDocuments(filter),
  ]);
  res.json({
    items: orders.map((o) => ({
      ...o,
      customer: o.userId ? { name: o.userId.name, email: o.userId.email } : null,
      userId: o.userId ? o.userId._id : null,
    })),
    total,
    page,
    pages: Math.ceil(total / limit),
  });
});

// Allowed status changes. Cancelling goes through the cancelOrder procedure.
const NEXT_STATUS = { pending: ["confirmed"], confirmed: ["shipped"], shipped: ["delivered"] };

router.patch("/orders/:id/status", async (req, res) => {
  const id = toObjectId(req.params.id, "order id");
  const status = req.body.status;

  if (status === "cancelled") {
    const order = await cancelOrder(req.user.id, id, { isAdmin: true });
    clearCache();
    return res.json({ order });
  }

  const order = await Order.findById(id);
  if (!order) throw new BusinessError("Order not found", 404);
  if (!(NEXT_STATUS[order.status] || []).includes(status)) {
    throw new BusinessError("An order can not move from " + order.status + " to " + status, 409);
  }
  order.status = status;
  await order.save();
  clearCache();
  res.json({ order });
});

module.exports = router;
