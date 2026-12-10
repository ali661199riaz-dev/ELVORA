const express = require("express");
const { Order, CouponUsage } = require("../models");
const { requireAuth } = require("../middleware/auth");
const { BusinessError } = require("../utils/errors");
const { toObjectId, pageParams, clearCache } = require("../utils/helpers");
const { checkout } = require("../procedures/checkout");
const { cancelOrder } = require("../procedures/cancelOrder");

const router = express.Router();
router.use(requireAuth);

// POST /api/orders/checkout  { shippingAddress: {street, city, country}, paymentMethod }
// Runs the "checkout" procedure (one ACID transaction, rolls back on any problem)
router.post("/checkout", async (req, res) => {
  const order = await checkout(req.user.id, req.body || {});
  clearCache();
  res.status(201).json({
    order,
    subtotal: order.$locals.subtotal,
    discount: order.$locals.discount || 0,
    couponCode: order.$locals.couponCode || null,
  });
});

// GET /api/orders : my orders (newest first)
router.get("/", async (req, res) => {
  const { page, limit, skip } = pageParams(req.query, 10, 30);
  const filter = { userId: req.user.id };
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    Order.countDocuments(filter),
  ]);
  // Show the coupon used on each order (saved by the checkout procedure)
  const usages = await CouponUsage.find({ orderId: { $in: orders.map((o) => o._id) } }).lean();
  const byOrder = new Map(usages.map((u) => [String(u.orderId), u]));
  const items = orders.map((o) => {
    const u = byOrder.get(String(o._id));
    return { ...o, couponCode: u ? u.code : null, discount: u ? u.discount : 0 };
  });
  res.json({ items, total, page, pages: Math.ceil(total / limit) });
});

// GET /api/orders/:id
router.get("/:id", async (req, res) => {
  const order = await Order.findById(toObjectId(req.params.id, "order id")).lean();
  const mine = order && String(order.userId) === String(req.user.id);
  if (!order || (!mine && req.user.role !== "admin")) throw new BusinessError("Order not found", 404);
  const usage = await CouponUsage.findOne({ orderId: order._id }).lean();
  res.json({ order: { ...order, couponCode: usage ? usage.code : null, discount: usage ? usage.discount : 0 } });
});

// POST /api/orders/:id/cancel  -> runs the "cancelOrder" procedure
router.post("/:id/cancel", async (req, res) => {
  const order = await cancelOrder(req.user.id, toObjectId(req.params.id, "order id"), {
    isAdmin: req.user.role === "admin",
  });
  clearCache();
  res.json({ order });
});

module.exports = router;
