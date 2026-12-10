const express = require("express");
const { Product, Review, User } = require("../models");
const { requireAuth, requireRole } = require("../middleware/auth");
const { BusinessError } = require("../utils/errors");
const { escapeRegex, toObjectId, pageParams, cached } = require("../utils/helpers");
const { finalPrice, FINAL_PRICE_FUNCTION } = require("../functions/pricing");

const router = express.Router();

const SORTS = {
  newest: { createdAt: -1, _id: -1 },
  price_asc: { price: 1, _id: 1 },
  price_desc: { price: -1, _id: 1 },
  discount: { discount: -1, _id: 1 },
  stock_low: { stock: 1, _id: 1 },
};

// Adds average rating + number of reviews to a list of products (one query)
async function withRatings(products) {
  const ids = products.map((p) => p._id);
  const stats = await Review.aggregate([
    { $match: { productId: { $in: ids } } },
    { $group: { _id: "$productId", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
  ]);
  const byId = new Map(stats.map((s) => [String(s._id), s]));
  return products.map((p) => {
    const s = byId.get(String(p._id));
    return {
      ...p,
      finalPrice: finalPrice(p.price, p.discount),
      rating: s ? Math.round(s.avg * 10) / 10 : 0,
      reviewCount: s ? s.count : 0,
    };
  });
}

// GET /api/products?search=&category=&brand=&minPrice=&maxPrice=&inStock=true&sort=&page=&limit=
router.get("/", async (req, res) => {
  const { search, category, brand, minPrice, maxPrice, inStock, sort = "newest" } = req.query;
  const { page, limit, skip } = pageParams(req.query, 12, 48);

  const filter = {};
  if (search && String(search).trim()) {
    const rx = new RegExp(escapeRegex(String(search).trim()), "i");
    filter.$or = [{ title: rx }, { brand: rx }, { category: rx }];
  }
  if (category) filter.category = category;
  if (brand) filter.brand = brand;
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (inStock === "true") filter.stock = { $gt: 0 };

  const [items, total] = await Promise.all([
    Product.find(filter).sort(SORTS[sort] || SORTS.newest).skip(skip).limit(limit).lean(),
    Product.countDocuments(filter),
  ]);

  res.json({ items: await withRatings(items), total, page, pages: Math.ceil(total / limit) });
});

// GET /api/products/meta : categories (with counts), brands, price range for the filters
router.get("/meta", async (req, res) => {
  const meta = await cached("products-meta", 60_000, async () => {
    const [categories, brands, range] = await Promise.all([
      Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      Product.distinct("brand"),
      Product.aggregate([{ $group: { _id: null, min: { $min: "$price" }, max: { $max: "$price" } } }]),
    ]);
    return {
      categories: categories.map((c) => ({ name: c._id, count: c.count })),
      brands: brands.filter(Boolean).sort(),
      minPrice: range[0] ? range[0].min : 0,
      maxPrice: range[0] ? range[0].max : 0,
    };
  });
  res.json(meta);
});

// GET /api/products/deals : biggest discounts. The final price is computed by a
// server-side $function that runs INSIDE MongoDB (user-defined function).
router.get("/deals", async (req, res) => {
  const items = await cached("products-deals", 60_000, async () => {
    let rows;
    try {
      rows = await Product.aggregate([
        { $match: { discount: { $gte: 15 }, stock: { $gt: 0 } } },
        { $sort: { discount: -1, _id: 1 } },
        { $limit: 8 },
        { $addFields: { finalPrice: FINAL_PRICE_FUNCTION } },
      ]);
    } catch (e) {
      // If server-side JavaScript is disabled, use the same logic in the backend
      rows = await Product.find({ discount: { $gte: 15 }, stock: { $gt: 0 } })
        .sort({ discount: -1, _id: 1 })
        .limit(8)
        .lean();
      rows = rows.map((p) => ({ ...p, finalPrice: finalPrice(p.price, p.discount) }));
    }
    return withRatings(rows);
  });
  res.json({ items });
});

// GET /api/products/top-rated : best average rating (at least 3 reviews)
router.get("/top-rated", async (req, res) => {
  const items = await cached("products-top-rated", 60_000, async () => {
    const top = await Review.aggregate([
      { $group: { _id: "$productId", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
      { $match: { count: { $gte: 3 } } },
      { $sort: { avg: -1, count: -1 } },
      { $limit: 8 },
    ]);
    const products = await Product.find({ _id: { $in: top.map((t) => t._id) } }).lean();
    const byId = new Map(products.map((p) => [String(p._id), p]));
    return top
      .filter((t) => byId.has(String(t._id)))
      .map((t) => {
        const p = byId.get(String(t._id));
        return { ...p, finalPrice: finalPrice(p.price, p.discount), rating: Math.round(t.avg * 10) / 10, reviewCount: t.count };
      });
  });
  res.json({ items });
});

// GET /api/products/:id
router.get("/:id", async (req, res) => {
  const id = toObjectId(req.params.id, "product id");
  const product = await Product.findById(id).lean();
  if (!product) throw new BusinessError("Product not found", 404);

  const [seller, related] = await Promise.all([
    User.findById(product.sellerId).select("name store").lean(),
    Product.find({ category: product.category, _id: { $ne: id }, stock: { $gt: 0 } }).limit(4).lean(),
  ]);
  const [detail] = await withRatings([product]);
  res.json({
    product: {
      ...detail,
      sellerName: seller ? (seller.store && seller.store.name) || seller.name : "ELVORA Seller",
    },
    related: await withRatings(related),
  });
});

// GET /api/products/:id/reviews
router.get("/:id/reviews", async (req, res) => {
  const id = toObjectId(req.params.id, "product id");
  const reviews = await Review.find({ productId: id })
    .sort({ createdAt: -1 })
    .limit(30)
    .populate("userId", "name")
    .lean();
  res.json({
    items: reviews.map((r) => ({
      id: r._id,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt,
      userName: r.userId ? r.userId.name : "Customer",
    })),
  });
});

// POST /api/products/:id/reviews  (logged-in customer, one review per product)
router.post("/:id/reviews", requireAuth, requireRole("customer"), async (req, res) => {
  const id = toObjectId(req.params.id, "product id");
  const rating = Number(req.body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    throw new BusinessError("Rating must be a whole number from 1 to 5");
  }
  const exists = await Product.exists({ _id: id });
  if (!exists) throw new BusinessError("Product not found", 404);

  try {
    const review = await Review.create({
      productId: id,
      userId: req.user.id,
      rating,
      comment: String(req.body.comment || "").slice(0, 500),
    });
    res.status(201).json({ review });
  } catch (e) {
    if (e.code === 11000) throw new BusinessError("You have already reviewed this product", 409);
    throw e;
  }
});

module.exports = router;
module.exports.withRatings = withRatings;
