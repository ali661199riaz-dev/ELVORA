const express = require("express");
const { Cart, Product } = require("../models");
const { requireAuth } = require("../middleware/auth");
const { BusinessError } = require("../utils/errors");
const { toObjectId } = require("../utils/helpers");
const { finalPrice } = require("../functions/pricing");

const router = express.Router();
router.use(requireAuth);

// Builds the cart as the website needs it (product details, line totals, grand total)
async function cartView(userId) {
  const cart = await Cart.findOne({ userId }).lean();
  const rows = cart ? cart.items : [];
  const products = await Product.find({ _id: { $in: rows.map((r) => r.productId) } }).lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));

  const items = [];
  for (const r of rows) {
    const p = byId.get(String(r.productId));
    if (!p) continue;
    const price = finalPrice(p.price, p.discount);
    items.push({
      productId: p._id,
      title: p.title,
      category: p.category,
      image: p.images && p.images[0],
      images: p.images,
      price: p.price,
      discount: p.discount,
      finalPrice: price,
      stock: p.stock,
      qty: r.qty,
      options: r.options && (r.options.size || r.options.color) ? r.options : null,
      lineTotal: price * r.qty,
    });
  }
  return {
    items,
    count: items.reduce((n, i) => n + i.qty, 0),
    total: items.reduce((n, i) => n + i.lineTotal, 0),
  };
}

router.get("/", async (req, res) => {
  res.json(await cartView(req.user.id));
});

// Size / colour the customer picked (only values the product really offers)
function pickOptions(product, body) {
  const a = product.attributes || {};
  const out = {};
  if (Array.isArray(a.sizes) && a.sizes.length) {
    if (!a.sizes.includes(String(body.size))) throw new BusinessError("Please choose a size");
    out.size = String(body.size);
  }
  if (Array.isArray(a.colors) && a.colors.length) {
    out.color = a.colors.includes(String(body.color)) ? String(body.color) : a.colors[0];
  }
  return out;
}

// POST /api/cart/items  { productId, qty, size?, color? }
router.post("/items", async (req, res) => {
  const productId = toObjectId(req.body.productId, "product id");
  const qty = parseInt(req.body.qty, 10) || 1;
  if (qty < 1) throw new BusinessError("Quantity must be at least 1");

  const product = await Product.findById(productId);
  if (!product) throw new BusinessError("Product not found", 404);
  if (product.stock < 1) throw new BusinessError("This product is out of stock", 409);

  let cart = await Cart.findOne({ userId: req.user.id });
  if (!cart) cart = new Cart({ userId: req.user.id, items: [] });

  const options = pickOptions(product, req.body);
  const line = cart.items.find((i) => String(i.productId) === String(productId));
  const newQty = Math.min((line ? line.qty : 0) + qty, product.stock);
  if (line) {
    line.qty = newQty;
    line.options = options; // the latest choice wins
  } else cart.items.push({ productId, qty: newQty, options });
  await cart.save();

  res.status(201).json(await cartView(req.user.id));
});

// PUT /api/cart/items/:productId  { qty }   (qty 0 removes the line)
router.put("/items/:productId", async (req, res) => {
  const productId = toObjectId(req.params.productId, "product id");
  const qty = parseInt(req.body.qty, 10);
  if (Number.isNaN(qty) || qty < 0) throw new BusinessError("Invalid quantity");

  const cart = await Cart.findOne({ userId: req.user.id });
  if (!cart) throw new BusinessError("Your cart is empty", 404);
  const line = cart.items.find((i) => String(i.productId) === String(productId));
  if (!line) throw new BusinessError("This product is not in your cart", 404);

  if (qty === 0) {
    cart.items = cart.items.filter((i) => String(i.productId) !== String(productId));
  } else {
    const product = await Product.findById(productId);
    line.qty = Math.min(qty, product ? product.stock : qty);
    if (line.qty < 1) cart.items = cart.items.filter((i) => String(i.productId) !== String(productId));
  }
  await cart.save();
  res.json(await cartView(req.user.id));
});

router.delete("/items/:productId", async (req, res) => {
  const productId = toObjectId(req.params.productId, "product id");
  await Cart.updateOne({ userId: req.user.id }, { $pull: { items: { productId } } });
  res.json(await cartView(req.user.id));
});

router.delete("/", async (req, res) => {
  await Cart.updateOne({ userId: req.user.id }, { $set: { items: [] } });
  res.json(await cartView(req.user.id));
});

module.exports = router;
