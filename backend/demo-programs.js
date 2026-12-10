// VIVA DEMO: shows the procedures, the function, the rollback and the triggers.
//   node demo-programs.js
// It creates a temporary "Demo Phone", runs everything, prints the result and
// then deletes the temporary data again.
require("dotenv").config();
const mongoose = require("mongoose");
const { User, Product, Cart, Order, InventoryLog, Alert, StockAudit } = require("./models");
const { checkout } = require("./procedures/checkout");
const { cancelOrder } = require("./procedures/cancelOrder");
const { restockProduct } = require("./procedures/restockProduct");
const { startTriggers } = require("./triggers");
const { finalPrice, orderTotal } = require("./functions/pricing");

const address = { street: "1 Demo Road", city: "Lahore", country: "Pakistan" };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const line = (t) => console.log("\n=== " + t + " ===");

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const stream = await startTriggers();

  const seller = await User.findOne({ role: "seller" });
  const customer = await User.findOne({ role: "customer" });
  const phone = await Product.create({
    title: "Demo Phone", category: "Electronics", brand: "Zenix",
    price: 10000, discount: 10, stock: 7, sellerId: seller._id,
  });
  const stockNow = async () => (await Product.findById(phone._id)).stock;

  line("FUNCTION: finalPrice(10000, 10%) and orderTotal");
  console.log("finalPrice(10000, 10) =", finalPrice(10000, 10), "(expected 9000)");
  console.log("orderTotal([2 x 9000, 1 x 500]) =", orderTotal([{ qty: 2, price: 9000 }, { qty: 1, price: 500 }]), "(expected 18500)");

  line("PROCEDURE checkout: success (3 pieces, stock 7 -> 4)");
  await Cart.findOneAndUpdate({ userId: customer._id }, { items: [{ productId: phone._id, qty: 3 }] }, { upsert: true });
  const order = await checkout(customer._id, { shippingAddress: address, paymentMethod: "cod" });
  console.log("Order total:", order.total, "(expected 27000) | stock now:", await stockNow());

  line("ROLLBACK: checkout of 10 pieces, only 4 left");
  await Cart.findOneAndUpdate({ userId: customer._id }, { items: [{ productId: phone._id, qty: 10 }] }, { upsert: true });
  const ordersBefore = await Order.countDocuments();
  try {
    await checkout(customer._id, { shippingAddress: address, paymentMethod: "cod" });
  } catch (e) {
    console.log("Rejected:", e.message);
  }
  console.log("Stock still:", await stockNow(), "| new orders created:", (await Order.countDocuments()) - ordersBefore, "(expected 0)");
  await Cart.updateOne({ userId: customer._id }, { $set: { items: [] } });

  line("PROCEDURE cancelOrder (stock 4 -> 7)");
  const cancelled = await cancelOrder(customer._id, order._id);
  console.log("Order status:", cancelled.status, "| stock now:", await stockNow());

  line("PROCEDURE restockProduct (+10, stock 7 -> 17)");
  await restockProduct(seller._id, phone._id, 10);
  console.log("Stock now:", await stockNow());

  line("TRIGGERS (Change Streams) wrote these rows by themselves");
  await wait(2500);
  const audit = await StockAudit.find({ productId: phone._id }).sort({ at: 1 }).lean();
  console.table(audit.map((a) => ({ before: a.before, after: a.after, change: a.change })));
  const alerts = await Alert.find({ productId: phone._id }).lean();
  console.log("Alerts:", alerts.map((a) => a.message));

  line("INVENTORY LOG written inside the procedures");
  const log = await InventoryLog.find({ productId: phone._id }).sort({ date: 1 }).lean();
  console.table(log.map((l) => ({ change: l.change, reason: l.reason })));

  // Clean up the temporary data
  await stream.close();
  await Promise.all([
    Order.deleteMany({ "items.productId": phone._id }),
    InventoryLog.deleteMany({ productId: phone._id }),
    StockAudit.deleteMany({ productId: phone._id }),
    Alert.deleteMany({ productId: phone._id }),
    Product.deleteOne({ _id: phone._id }),
  ]);
  console.log("\nDemo data removed. Done.");
  await mongoose.disconnect();
})().catch(async (e) => {
  console.error("Demo failed:", e.message);
  await mongoose.disconnect();
  process.exit(1);
});
