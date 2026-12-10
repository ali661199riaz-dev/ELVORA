// ---------------------------------------------------------------
// STORED PROCEDURE (MongoDB style): restockProduct
// A seller adds new pieces to the stock of HIS OWN product.
// The stock change and the inventory log are saved together (one transaction).
// ---------------------------------------------------------------
const mongoose = require("mongoose");
const { Product, InventoryLog } = require("../models");
const { BusinessError } = require("../utils/errors");

async function restockProduct(sellerId, productId, qty) {
  if (!Number.isInteger(qty) || qty <= 0 || qty > 100000) {
    throw new BusinessError("Quantity must be a whole number between 1 and 100000", 400);
  }

  const session = await mongoose.startSession();
  try {
    let updated;
    await session.withTransaction(async () => {
      // Only the owner of the product can restock it
      updated = await Product.findOneAndUpdate(
        { _id: productId, sellerId },
        { $inc: { stock: qty } },
        { returnDocument: "after", session }
      );
      if (!updated) throw new BusinessError("Product not found in your shop", 404);

      await InventoryLog.create(
        [{ productId: updated._id, sellerId, change: qty, reason: "restock" }],
        { session }
      );
    });
    return updated;
  } finally {
    await session.endSession();
  }
}

module.exports = { restockProduct };
