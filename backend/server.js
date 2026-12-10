const path = require("path");
// Always read backend/.env, even when the server is started from another folder
require("dotenv").config({ path: path.join(__dirname, ".env"), quiet: true });
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");

require("./models");
const { startTriggers } = require("./triggers");
const { securityHeaders } = require("./middleware/security");
const { ensureDefaultCoupons } = require("./functions/defaultCoupons");
const { ensureOrderValidator } = require("./functions/orderValidator");

// Stop early with a clear message if the settings are missing
for (const name of ["MONGO_URI", "JWT_SECRET"]) {
  if (!process.env[name]) {
    console.error("Missing " + name + " in backend/.env (copy .env.example to .env and fill it in)");
    process.exit(1);
  }
}
if (process.env.JWT_SECRET.length < 32) {
  console.warn("[security] JWT_SECRET is short. Use a long random value (at least 32 characters).");
}

const app = express();
app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(securityHeaders);

// The website is served from this same server (or through the Vite proxy), so other
// websites do not need access. Extra origins can be allowed in .env: CORS_ORIGINS=https://a.com,https://b.com
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173,http://localhost:5000")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);
app.use(cors({ origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)) }));
app.use(express.json({ limit: "200kb" }));

app.get("/api/health", (req, res) => res.json({ status: "ok", message: "ELVORA API is running" }));
app.use("/api/auth", require("./routes/auth.routes"));
app.use("/api/products", require("./routes/products.routes"));
app.use("/api/cart", require("./routes/cart.routes"));
app.use("/api/orders", require("./routes/orders.routes"));
app.use("/api/seller", require("./routes/seller.routes"));
app.use("/api/uploads", require("./routes/uploads.routes"));
app.use("/api/admin", require("./routes/admin.routes"));
app.use("/api/admin", require("./routes/admin.modules.routes"));
app.use("/api/wishlist", require("./routes/wishlist.routes"));
app.use("/api/coupons", require("./routes/coupons.routes"));
app.use("/api/contact", require("./routes/contact.routes"));
app.use("/api", (req, res) => res.status(404).json({ error: "This API address does not exist" }));

// Uploaded product photos
app.use("/uploads", express.static(require("./routes/uploads.routes").UPLOAD_DIR, { maxAge: "7d" }));

// If the website was built (frontend/dist), the same server shows it too
const dist = path.join(__dirname, "..", "frontend", "dist");
if (fs.existsSync(dist)) {
  // Photos, videos and built files can be cached by the browser; index.html is always fresh
  app.use(
    express.static(dist, {
      maxAge: "7d",
      setHeaders: (res, file) => {
        if (file.endsWith("index.html")) res.setHeader("Cache-Control", "no-cache");
      },
    })
  );
  app.use((req, res, next) => (req.method === "GET" ? res.sendFile(path.join(dist, "index.html")) : next()));
}

// One place that turns every error into a clear JSON message
app.use((err, req, res, next) => {
  if (err.name === "BusinessError") return res.status(err.status).json({ error: err.message });
  if (err.name === "ValidationError") {
    return res.status(400).json({ error: Object.values(err.errors).map((e) => e.message).join(", ") });
  }
  if (err.name === "CastError") return res.status(400).json({ error: "Invalid value for " + err.path });
  if (err.code === 11000) return res.status(409).json({ error: "This value already exists" });
  if (err.code === 121) return res.status(400).json({ error: "The database rejected this data (validation rule)" });
  if (err.type === "entity.too.large") return res.status(413).json({ error: "The data sent is too big (photos: max 4 MB)" });
  if (err.type === "entity.parse.failed") return res.status(400).json({ error: "Invalid JSON" });
  console.error(err);
  res.status(500).json({ error: "Something went wrong on the server" });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(async () => {
    console.log("MongoDB connected");
    await startTriggers();
    await ensureDefaultCoupons();
    await ensureOrderValidator();
    app.listen(PORT, () => console.log("Server running on http://localhost:" + PORT));
  })
  .catch((err) => {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  });
