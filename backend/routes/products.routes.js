const express = require("express");
const { Product, Review, User, ProductQuestion } = require("../models");
const { rateLimit } = require("../middleware/security");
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

// Store names of all sellers (id -> name), cached for a minute
function storeNames() {
  return cached("store-names", 60_000, async () => {
    const sellers = await User.find({ role: "seller" }, { name: 1, "store.name": 1 }).lean();
    return new Map(sellers.map((u) => [String(u._id), (u.store && u.store.name) || u.name]));
  });
}

// Adds average rating, number of reviews and the store name to a list of products
async function withRatings(products) {
  const ids = products.map((p) => p._id);
  const [stats, stores] = await Promise.all([
    Review.aggregate([
      { $match: { productId: { $in: ids } } },
      { $group: { _id: "$productId", avg: { $avg: "$rating" }, count: { $sum: 1 } } },
    ]),
    storeNames(),
  ]);
  const byId = new Map(stats.map((s) => [String(s._id), s]));
  return products.map((p) => {
    const s = byId.get(String(p._id));
    return {
      ...p,
      sellerName: stores.get(String(p.sellerId)) || "ELVORA Seller",
      finalPrice: finalPrice(p.price, p.discount),
      rating: s ? Math.round(s.avg * 10) / 10 : 0,
      reviewCount: s ? s.count : 0,
    };
  });
}

// Seller scorecard shown on the product page: rating across ALL the seller's products
function sellerStats(sellerId) {
  return cached("seller:" + sellerId, 10 * 60 * 1000, async () => {
    const ids = await Product.find({ sellerId }).distinct("_id");
    const [r] = await Review.aggregate([
      { $match: { productId: { $in: ids } } },
      { $group: { _id: null, avg: { $avg: "$rating" }, count: { $sum: 1 }, positive: { $sum: { $cond: [{ $gte: ["$rating", 4] }, 1, 0] } } } },
    ]);
    return {
      products: ids.length,
      rating: r ? Math.round(r.avg * 10) / 10 : 0,
      reviews: r ? r.count : 0,
      positive: r && r.count ? Math.round((r.positive / r.count) * 100) : 0,
    };
  });
}

// GET /api/products?search=&category=&brand=&seller=&minPrice=&maxPrice=&inStock=true&sort=&page=&limit=
router.get("/", async (req, res) => {
  const { search, category, brand, seller, minPrice, maxPrice, inStock, sort = "newest" } = req.query;
  const { page, limit, skip } = pageParams(req.query, 12, 48);

  const filter = {};
  if (search && String(search).trim()) {
    const rx = new RegExp(escapeRegex(String(search).trim()), "i");
    filter.$or = [{ title: rx }, { brand: rx }, { category: rx }];
    // searching a store's name finds that store's products too
    const stores = [...(await storeNames())].filter(([, name]) => rx.test(name)).map(([id]) => toObjectId(id));
    if (stores.length) filter.$or.push({ sellerId: { $in: stores } });
  }
  if (seller) filter.sellerId = toObjectId(seller, "store");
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

// GET /api/products/meta?category= : categories (with counts), brands (of that category), price range
router.get("/meta", async (req, res) => {
  const category = typeof req.query.category === "string" ? req.query.category : "";
  const meta = await cached("products-meta:" + category, 60_000, async () => {
    const [categories, brands, range] = await Promise.all([
      Product.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
      Product.distinct("brand", category ? { category } : {}),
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
// GET /api/products/store/:sellerId : a store's public profile (name, city, rating, product count)
router.get("/store/:sellerId", async (req, res) => {
  const u = await User.findOne({ _id: toObjectId(req.params.sellerId, "store"), role: "seller" }).select("name store address createdAt").lean();
  if (!u) throw new BusinessError("Store not found", 404);
  const [stats, categories] = await Promise.all([
    sellerStats(u._id),
    Product.aggregate([{ $match: { sellerId: u._id } }, { $group: { _id: "$category", n: { $sum: 1 } } }, { $sort: { n: -1 } }]),
  ]);
  res.json({
    id: u._id,
    name: (u.store && u.store.name) || u.name,
    description: u.store && u.store.description,
    city: u.address && u.address.city,
    since: u.createdAt,
    categories: categories.map((c) => c._id),
    ...stats,
  });
});

// GET /api/products/stores : every store with its product count (for the shop filters)
router.get("/stores", async (req, res) => {
  const rows = await cached("stores-list", 60_000, async () => {
    const counts = await Product.aggregate([{ $group: { _id: "$sellerId", n: { $sum: 1 } } }]);
    const names = await storeNames();
    return counts.filter((c) => names.has(String(c._id))).map((c) => ({ id: c._id, name: names.get(String(c._id)), products: c.n })).sort((a, b) => a.name.localeCompare(b.name));
  });
  res.json({ items: rows });
});

router.get("/:id", async (req, res) => {
  const id = toObjectId(req.params.id, "product id");
  const product = await Product.findById(id).lean();
  if (!product) throw new BusinessError("Product not found", 404);

  const [seller, relatedPool] = await Promise.all([
    User.findById(product.sellerId).select("name store address createdAt").lean(),
    Product.aggregate([{ $match: { category: product.category, _id: { $ne: id }, stock: { $gt: 0 } } }, { $sample: { size: 40 } }]),
  ]);
  // 4 DIFFERENT models (many sellers can list the same model)
  const seen = new Set([product.images && product.images[0]]);
  const related = [];
  for (const r of relatedPool) {
    const key = r.images && r.images[0];
    if (seen.has(key)) continue;
    seen.add(key);
    related.push(r);
    if (related.length === 4) break;
  }
  const [detail] = await withRatings([product]);
  res.json({
    product: {
      ...detail,
      sellerName: seller ? (seller.store && seller.store.name) || seller.name : "ELVORA Seller",
      seller: seller
        ? { id: seller._id, city: seller.address && seller.address.city, since: seller.createdAt, ...(await sellerStats(seller._id)) }
        : null,
    },
    related: await withRatings(related),
  });
});

// ---------- Questions & answers ----------
const askLimit = rateLimit({ windowMs: 60 * 60 * 1000, max: 10, message: "You have asked several questions. Please wait a while." });

// GET /api/products/:id/questions
router.get("/:id/questions", async (req, res) => {
  const id = toObjectId(req.params.id, "product id");
  const rows = await ProductQuestion.find({ productId: id }).sort({ createdAt: -1 }).limit(30).populate("userId", "name").lean();
  res.json({
    items: rows.map((q) => ({
      id: q._id,
      question: q.question,
      answer: q.answer || null,
      answeredAt: q.answeredAt || null,
      createdAt: q.createdAt,
      userName: q.userId ? q.userId.name.split(" ")[0] : "Customer",
    })),
  });
});

// POST /api/products/:id/questions  { question }  (any logged-in user)
router.post("/:id/questions", requireAuth, askLimit, async (req, res) => {
  const id = toObjectId(req.params.id, "product id");
  const question = String(req.body.question || "").trim();
  if (question.length < 5) throw new BusinessError("Please write your question (at least 5 characters)");
  if (question.length > 300) throw new BusinessError("Questions can be at most 300 characters");
  if (!(await Product.exists({ _id: id }))) throw new BusinessError("Product not found", 404);
  const q = await ProductQuestion.create({ productId: id, userId: req.user.id, question });
  res.status(201).json({ id: q._id });
});

// PUT /api/products/questions/:qid/answer  { answer }  (the product's seller or an admin)
router.put("/questions/:qid/answer", requireAuth, requireRole("seller", "admin"), async (req, res) => {
  const qid = toObjectId(req.params.qid, "question id");
  const answer = String(req.body.answer || "").trim();
  if (answer.length < 2) throw new BusinessError("Please write an answer");
  if (answer.length > 500) throw new BusinessError("Answers can be at most 500 characters");
  const q = await ProductQuestion.findById(qid);
  if (!q) throw new BusinessError("Question not found", 404);
  if (req.user.role === "seller") {
    const own = await Product.exists({ _id: q.productId, sellerId: req.user.id });
    if (!own) throw new BusinessError("You can only answer questions about your own products", 403);
  }
  q.answer = answer;
  q.answeredAt = new Date();
  await q.save();
  res.json({ ok: true });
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
