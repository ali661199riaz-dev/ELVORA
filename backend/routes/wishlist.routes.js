const express = require("express");
const { Wishlist, Product } = require("../models");
const { requireAuth } = require("../middleware/auth");
const { toObjectId } = require("../utils/helpers");
const { BusinessError } = require("../utils/errors");
const { finalPrice } = require("../functions/pricing");

const router = express.Router();
router.use(requireAuth);

// GET /api/wishlist/ids : only the ids (used to colour the heart buttons)
router.get("/ids", async (req, res) => {
  const w = await Wishlist.findOne({ userId: req.user.id }).lean();
  res.json({ ids: (w ? w.productIds : []).map(String) });
});

// GET /api/wishlist : full products
router.get("/", async (req, res) => {
  const { withRatings } = require("./products.routes");
  const w = await Wishlist.findOne({ userId: req.user.id }).lean();
  const ids = w ? w.productIds : [];
  const products = await Product.find({ _id: { $in: ids } }).lean();
  const items = await withRatings(products.map((p) => ({ ...p, finalPrice: finalPrice(p.price, p.discount) })));
  res.json({ items });
});

// POST /api/wishlist/:productId : add (no error if it is already there)
router.post("/:productId", async (req, res) => {
  const id = toObjectId(req.params.productId, "product id");
  if (!(await Product.exists({ _id: id }))) throw new BusinessError("Product not found", 404);
  await Wishlist.updateOne({ userId: req.user.id }, { $addToSet: { productIds: id } }, { upsert: true });
  res.status(201).json({ ok: true });
});

// DELETE /api/wishlist/:productId
router.delete("/:productId", async (req, res) => {
  await Wishlist.updateOne({ userId: req.user.id }, { $pull: { productIds: toObjectId(req.params.productId, "product id") } });
  res.json({ ok: true });
});

module.exports = router;
