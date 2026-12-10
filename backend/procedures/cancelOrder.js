// ---------------------------------------------------------------
// STORED PROCEDURE (MongoDB style): cancelOrder
// In ONE transaction: put the stock back, write the inventory log and mark the
// order as cancelled. If any step fails, nothing is changed (ROLLBACK).
// ---------------------------------------------------------------
const mongoose = require("mongoose");
const { Order, Product, InventoryLog, Coupon, CouponUsage } = require("../models");
const { BusinessError } = require("../utils/errors");

async function cancelOrder(userId, orderId, { isAdmin = false } = {}) {
  const session = await mongoose.startSession();
  try {
    let result;
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);
      if (!order || (!isAdmin && String(order.userId) !== String(userId))) {
        throw new BusinessError("Order not found", 404);
      }
      if (!["pending", "confirmed"].includes(order.status)) {
        throw new BusinessError("A " + order.status + " order can not be cancelled", 409);
      }

      for (const item of order.items) {
        const p = await Product.findByIdAndUpdate(
          item.productId,
          { $inc: { stock: item.qty } },
          { returnDocument: "after", session }
        );
        if (p) {
          await InventoryLog.create(
            [{ productId: p._id, sellerId: p.sellerId, change: item.qty, reason: "order_cancelled" }],
            { session }
          );
        }
      }

      // Give the coupon back: a cancelled order should not use up the customer's coupon
      const usage = await CouponUsage.findOne({ orderId: order._id }).session(session);
      if (usage) {
        await CouponUsage.deleteOne({ _id: usage._id }, { session });
        await Coupon.updateOne({ _id: usage.couponId, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } }, { session });
      }

      order.status = "cancelled";
      await order.save({ session });
      result = order;
    });
    return result;
  } finally {
    await session.endSession();
  }
}

module.exports = { cancelOrder };
