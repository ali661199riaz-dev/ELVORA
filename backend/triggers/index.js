// ---------------------------------------------------------------
// TRIGGERS (MongoDB style): Change Streams
// MongoDB (local/community) has no CREATE TRIGGER. A Change Stream is the
// closest tool: MongoDB tells this program about every change in a collection
// and the program reacts. It fires for changes made by the website AND for
// changes made by hand (Compass, mongosh), just like an SQL trigger.
//
//   Trigger 1 (stock audit): every stock change is written to "stock_audit"
//                            with the value before and after.
//   Trigger 2 (low stock):   when stock falls to LOW_STOCK_LIMIT or below,
//                            an alert is written to "alerts".
// ---------------------------------------------------------------
const mongoose = require("mongoose");
const { Alert, StockAudit } = require("../models");

const LOW_STOCK_LIMIT = 5;

async function handleStockChange(change) {
  const after = change.fullDocument;
  const before = change.fullDocumentBeforeChange;
  if (!after) return;

  const oldStock = before ? before.stock : null;
  const newStock = after.stock;

  // Trigger 1: audit row
  await StockAudit.create({
    productId: after._id,
    title: after.title,
    before: oldStock,
    after: newStock,
    change: oldStock === null ? null : newStock - oldStock,
  });

  // Trigger 2: alert (only when the stock has just reached the limit)
  const justReachedLimit = newStock <= LOW_STOCK_LIMIT && (oldStock === null || oldStock > LOW_STOCK_LIMIT);
  if (justReachedLimit) {
    await Alert.create({
      type: newStock === 0 ? "out_of_stock" : "low_stock",
      productId: after._id,
      title: after.title,
      stock: newStock,
      message: newStock === 0 ? after.title + " is out of stock" : after.title + " is running low (" + newStock + " left)",
    });
  }
}

async function startTriggers() {
  const db = mongoose.connection.db;

  // Needed so a change event can also show the document BEFORE the change
  try {
    await db.command({ collMod: "products", changeStreamPreAndPostImages: { enabled: true } });
  } catch (e) {
    console.warn("[trigger] Could not enable pre-images (before/after values may be empty):", e.message);
  }

  const stream = db.collection("products").watch(
    [{ $match: { operationType: "update", "updateDescription.updatedFields.stock": { $exists: true } } }],
    { fullDocument: "updateLookup", fullDocumentBeforeChange: "whenAvailable" }
  );

  stream.on("change", (change) => {
    handleStockChange(change).catch((e) => console.error("[trigger] failed:", e.message));
  });
  stream.on("error", (e) => console.error("[trigger] change stream error:", e.message));

  console.log("[trigger] Change Stream triggers are running on the products collection");
  return stream;
}

module.exports = { startTriggers, LOW_STOCK_LIMIT };
