// All models in one place. Collections and fields match the database that was
// built in the MongoDB scripts (database/mongodb/01..12).
const mongoose = require("mongoose");

// The indexes already exist (created by database/mongodb/02_indexes.js), so
// Mongoose must not try to create them again.
mongoose.set("autoIndex", false);

const { Schema } = mongoose;

const User = mongoose.model(
  "User",
  new Schema(
    {
      name: { type: String, required: true, trim: true },
      email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: /^\S+@\S+\.\S+$/,
      },
      passwordHash: { type: String, required: true },
      role: { type: String, enum: ["customer", "seller", "admin"], default: "customer" },
      address: { street: String, city: String, country: String },
      phone: { type: String, trim: true, maxlength: 30 },
      // Only for sellers: the shop name customers see on product pages
      store: {
        name: { type: String, trim: true, maxlength: 60 },
        description: { type: String, trim: true, maxlength: 400 },
      },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
  )
);

const Product = mongoose.model(
  "Product",
  new Schema(
    {
      title: { type: String, required: true, trim: true },
      category: { type: String, required: true, trim: true },
      brand: { type: String, trim: true },
      price: { type: Number, required: true, min: 0.01 },
      discount: { type: Number, default: 0, min: 0, max: 100 },
      stock: { type: Number, required: true, min: 0, validate: Number.isInteger },
      attributes: { type: Schema.Types.Mixed, default: {} },
      images: { type: [String], default: [] },
      sellerId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
  )
);

// Cash on delivery, demo card, and demo JazzCash / Easypaisa mobile wallets
const PAYMENT_METHODS = ["cod", "simulated", "jazzcash", "easypaisa"];

const Cart = mongoose.model(
  "Cart",
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
      items: [
        {
          _id: false,
          productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
          qty: { type: Number, required: true, min: 1, validate: Number.isInteger },
          // chosen size / colour for clothing and shoes
          options: { size: String, color: String },
        },
      ],
    },
    { timestamps: { createdAt: false, updatedAt: true } }
  )
);

const Order = mongoose.model(
  "Order",
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      // Items are EMBEDDED inside the order (a price snapshot at the time of purchase)
      items: {
        type: [
          {
            _id: false,
            productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
            title: { type: String, required: true },
            qty: { type: Number, required: true, min: 1 },
            price: { type: Number, required: true, min: 0 },
            options: { size: String, color: String },
          },
        ],
        validate: (v) => v.length > 0,
      },
      total: { type: Number, required: true, min: 0 },
      status: {
        type: String,
        enum: ["pending", "confirmed", "shipped", "delivered", "cancelled"],
        default: "pending",
      },
      shippingAddress: {
        street: { type: String, required: true },
        city: { type: String, required: true },
        country: { type: String, required: true },
      },
      paymentMethod: { type: String, enum: PAYMENT_METHODS, required: true },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
  )
);

// Customer questions about a product, answered by its seller
const ProductQuestion = mongoose.model(
  "ProductQuestion",
  new Schema(
    {
      productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      question: { type: String, required: true, trim: true, minlength: 5, maxlength: 300 },
      answer: { type: String, trim: true, maxlength: 500 },
      answeredAt: Date,
    },
    { timestamps: { createdAt: true, updatedAt: false }, collection: "product_questions" }
  )
);

const Review = mongoose.model(
  "Review",
  new Schema(
    {
      productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      rating: { type: Number, required: true, min: 1, max: 5, validate: Number.isInteger },
      comment: { type: String, trim: true, maxlength: 500 },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
  )
);

const InventoryLog = mongoose.model(
  "InventoryLog",
  new Schema(
    {
      productId: { type: Schema.Types.ObjectId, ref: "Product", required: true },
      sellerId: { type: Schema.Types.ObjectId, ref: "User" },
      change: { type: Number, required: true },
      reason: { type: String, required: true },
      date: { type: Date, default: Date.now },
    },
    { collection: "inventory_log" }
  )
);

// Written by the Change Stream triggers (see triggers/index.js)
const Alert = mongoose.model(
  "Alert",
  new Schema({}, { strict: false, collection: "alerts", timestamps: { createdAt: true, updatedAt: false } })
);

const StockAudit = mongoose.model(
  "StockAudit",
  new Schema(
    {
      productId: Schema.Types.ObjectId,
      title: String,
      before: Number,
      after: Number,
      change: Number,
      at: { type: Date, default: Date.now },
    },
    { collection: "stock_audit" }
  )
);

// ---- Collections added for the website modules (new collections, no validators needed) ----
const Coupon = mongoose.model(
  "Coupon",
  new Schema(
    {
      code: { type: String, required: true, uppercase: true, trim: true },
      type: { type: String, enum: ["percent", "fixed"], required: true },
      value: { type: Number, required: true, min: 1 },
      minOrder: { type: Number, default: 0, min: 0 },
      maxDiscount: { type: Number, default: 0, min: 0 }, // 0 = no limit (only for percent)
      expiresAt: { type: Date },
      active: { type: Boolean, default: true },
      usedCount: { type: Number, default: 0 },
      description: { type: String, default: "" },
    },
    { timestamps: { createdAt: true, updatedAt: false }, collection: "coupons" }
  )
);

const CouponUsage = mongoose.model(
  "CouponUsage",
  new Schema(
    {
      couponId: { type: Schema.Types.ObjectId, ref: "Coupon", required: true },
      code: String,
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      orderId: { type: Schema.Types.ObjectId, ref: "Order" },
      discount: Number,
    },
    { timestamps: { createdAt: true, updatedAt: false }, collection: "coupon_usage" }
  )
);

const Wishlist = mongoose.model(
  "Wishlist",
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      productIds: [{ type: Schema.Types.ObjectId, ref: "Product" }],
    },
    { timestamps: { createdAt: false, updatedAt: true }, collection: "wishlists" }
  )
);

const ContactMessage = mongoose.model(
  "ContactMessage",
  new Schema(
    {
      name: { type: String, required: true, trim: true, maxlength: 80 },
      email: { type: String, required: true, trim: true, lowercase: true },
      subject: { type: String, trim: true, maxlength: 120, default: "" },
      message: { type: String, required: true, trim: true, maxlength: 2000 },
      read: { type: Boolean, default: false },
    },
    { timestamps: { createdAt: true, updatedAt: false }, collection: "contact_messages" }
  )
);

const PasswordReset = mongoose.model(
  "PasswordReset",
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      tokenHash: { type: String, required: true },
      expiresAt: { type: Date, required: true },
      used: { type: Boolean, default: false },
    },
    { timestamps: { createdAt: true, updatedAt: false }, collection: "password_resets" }
  )
);

module.exports = {
  PasswordReset,
  User, Product, Cart, Order, Review, InventoryLog, Alert, StockAudit,
  Coupon, CouponUsage, Wishlist, ContactMessage, ProductQuestion, PAYMENT_METHODS,
};
