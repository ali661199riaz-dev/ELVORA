const express = require("express");
const { Cart, Product, Coupon, CouponUsage } = require("../models");
const { requireAuth } = require("../middleware/auth");
const { BusinessError } = require("../utils/errors");
const { finalPrice } = require("../functions/pricing");
const { couponDiscount, checkCoupon } = require("../functions/coupons");

const router = express.Router();

// GET /api/coupons/active : public list of running offers (shown in the popup and on the cart)
router.get("/active", async (req, res) => {
  const items = await Coupon.find({ active: true, $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] })
    .sort({ createdAt: -1 })
    .select("code type value minOrder maxDiscount description")
    .lean();
  res.json({ items });
});

// POST /api/coupons/validate  { code } : checks the code against the current cart
router.post("/validate", requireAuth, async (req, res) => {
  const code = String((req.body || {}).code || "").trim().toUpperCase();
  if (!code) throw new BusinessError("Please enter a coupon code");

  const cart = await Cart.findOne({ userId: req.user.id }).lean();
  if (!cart || cart.items.length === 0) throw new BusinessError("Your cart is empty");
  const products = await Product.find({ _id: { $in: cart.items.map((i) => i.productId) } }).lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));
  const subtotal = cart.items.reduce((sum, i) => {
    const p = byId.get(String(i.productId));
    return sum + (p ? finalPrice(p.price, p.discount) * i.qty : 0);
  }, 0);

  const coupon = await Coupon.findOne({ code }).lean();
  const used = coupon ? await CouponUsage.exists({ couponId: coupon._id, userId: req.user.id }) : false;
  checkCoupon(coupon, subtotal, used);
  const discount = couponDiscount(coupon, subtotal);
  res.json({ code: coupon.code, description: coupon.description, subtotal, discount, total: subtotal - discount });
});

module.exports = router;
