// ---------------------------------------------------------------
// STORED PROCEDURE (MongoDB style): checkout
// MongoDB has no CREATE PROCEDURE. The same idea is written as a function that
// runs one multi-document ACID transaction:
//   BEGIN  -> session.withTransaction(...)
//   COMMIT -> the callback finishes without an error
//   ROLLBACK -> any error thrown inside the callback undoes EVERYTHING
// ---------------------------------------------------------------
const mongoose = require("mongoose");
const { Cart, Product, Order, InventoryLog, Coupon, CouponUsage, PAYMENT_METHODS } = require("../models");
const { finalPrice, orderTotal } = require("../functions/pricing");
const { couponDiscount, checkCoupon } = require("../functions/coupons");
const { BusinessError } = require("../utils/errors");

async function checkout(userId, { shippingAddress, paymentMethod, couponCode } = {}) {
  const a = shippingAddress || {};
  if (!a.street || !a.city || !a.country) {
    throw new BusinessError("Please enter the full shipping address", 400);
  }
  if (!PAYMENT_METHODS.includes(paymentMethod)) {
    throw new BusinessError("Please choose a payment method", 400);
  }

  const session = await mongoose.startSession();
  try {
    let order;
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({ userId }).session(session);
      if (!cart || cart.items.length === 0) throw new BusinessError("Your cart is empty", 400);

      const items = [];
      for (const ci of cart.items) {
        // Check stock AND reduce it in ONE atomic step.
        // If two customers buy the last piece together, only one of them wins.
        const p = await Product.findOneAndUpdate(
          { _id: ci.productId, stock: { $gte: ci.qty } },
          { $inc: { stock: -ci.qty } },
          { returnDocument: "after", session }
        );
        if (!p) {
          const current = await Product.findById(ci.productId).session(session);
          const name = current ? current.title : "a product in your cart";
          throw new BusinessError("Not enough stock for " + name, 409);
        }
        const line = { productId: p._id, title: p.title, qty: ci.qty, price: finalPrice(p.price, p.discount) };
        if (ci.options && (ci.options.size || ci.options.color)) line.options = { size: ci.options.size, color: ci.options.color };
        items.push(line);
        await InventoryLog.create(
          [{ productId: p._id, sellerId: p.sellerId, change: -ci.qty, reason: "sale" }],
          { session }
        );
      }

      // Optional coupon: checked inside the same transaction, so a failed order never uses it up
      const subtotal = orderTotal(items);
      let discount = 0;
      let coupon = null;
      if (couponCode) {
        coupon = await Coupon.findOne({ code: String(couponCode).trim().toUpperCase() }).session(session);
        const used = coupon ? await CouponUsage.exists({ couponId: coupon._id, userId }).session(session) : false;
        checkCoupon(coupon, subtotal, used);
        discount = couponDiscount(coupon, subtotal);
      }

      [order] = await Order.create(
        [{ userId, items, total: subtotal - discount, status: "confirmed", shippingAddress: a, paymentMethod }],
        { session }
      );
      if (coupon) {
        await CouponUsage.create([{ couponId: coupon._id, code: coupon.code, userId, orderId: order._id, discount }], { session });
        await Coupon.updateOne({ _id: coupon._id }, { $inc: { usedCount: 1 } }, { session });
      }
      order.$locals.subtotal = subtotal;
      order.$locals.discount = discount;
      order.$locals.couponCode = coupon ? coupon.code : null;
      await Cart.updateOne({ userId }, { $set: { items: [] } }, { session });
    });
    return order;
  } finally {
    await session.endSession();
  }
}

module.exports = { checkout };
