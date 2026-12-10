const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { User, PasswordReset } = require("../models");
const { requireAuth } = require("../middleware/auth");
const { rateLimit } = require("../middleware/security");
const { BusinessError } = require("../utils/errors");

const router = express.Router();

function makeToken(user) {
  return jwt.sign(
    { id: String(user._id), role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
}

function publicUser(u) {
  return {
    id: u._id,
    name: u.name,
    email: u.email,
    role: u.role,
    address: u.address,
    phone: u.phone || "",
    store:
      u.role === "seller"
        ? { name: (u.store && u.store.name) || "", description: (u.store && u.store.description) || "" }
        : undefined,
  };
}

// Same password rules everywhere a password is chosen
function checkPassword(password) {
  const p = String(password || "");
  if (p.length < 8) throw new BusinessError("Password must be at least 8 characters");
  if (p.length > 128) throw new BusinessError("Password is too long");
  if (!/[A-Za-z]/.test(p) || !/[0-9]/.test(p)) throw new BusinessError("Password must contain letters and numbers");
}

// Brute-force protection for login, spam protection for sign-up
const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  key: (req) => req.ip + "|" + String((req.body || {}).email || "").trim().toLowerCase(),
  message: "Too many login attempts. Please wait 15 minutes and try again.",
});
const registerLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: "Too many accounts were created from this network. Please try again later.",
});
const passwordLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: "Too many attempts. Please wait a few minutes." });

// Register: the visitor chooses a "customer" account (to shop) or a "seller" account (to sell).
// Admin accounts can NEVER be created here.
router.post("/register", registerLimit, async (req, res) => {
  const { name, email, password, address, phone, accountType, store } = req.body || {};
  const role = accountType === "seller" ? "seller" : "customer";

  if (!name || !String(name).trim() || !email || !password) throw new BusinessError("Name, email and password are required");
  if (String(name).trim().length > 60) throw new BusinessError("Name is too long (max 60 characters)");
  const mail = String(email).trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(mail)) throw new BusinessError("Please enter a valid email address");
  checkPassword(password);

  // Required for everyone: a Pakistani mobile number and a city (for delivery / pickup)
  if (!/^03\d{2}-?\d{7}$/.test(String(phone || "").trim())) throw new BusinessError("Please enter a valid mobile number, like 0300-1234567");
  if (!String(address?.city || "").trim()) throw new BusinessError("Please enter your city");
  if (role === "seller" && !String(address?.street || "").trim()) throw new BusinessError("Please enter your pickup / business address");

  let storeData;
  if (role === "seller") {
    const storeName = String((store && store.name) || "").trim();
    if (storeName.length < 2) throw new BusinessError("Please enter your store name");
    storeData = {
      name: storeName.slice(0, 60),
      description: String((store && store.description) || "").trim().slice(0, 400),
    };
  }

  const exists = await User.findOne({ email: mail });
  if (exists) throw new BusinessError("This email is already registered. Please log in instead.", 409);

  const passwordHash = await bcrypt.hash(String(password), 10);
  const user = await User.create({
    name: String(name).trim(),
    email: mail,
    passwordHash,
    role,
    phone: String(phone || "").trim().slice(0, 30),
    ...(storeData ? { store: storeData } : {}),
    address: {
      street: String(address?.street || "").trim(),
      city: String(address?.city || "").trim(),
      country: String(address?.country || "Pakistan").trim(),
    },
  });
  res.status(201).json({ token: makeToken(user), user: publicUser(user) });
});

// Login. The website also sends which kind of account the person picked (customer / seller),
// so somebody who picked the wrong one gets a clear message. Admins can log in from either.
router.post("/login", loginLimit, async (req, res) => {
  const { email, password, accountType } = req.body || {};
  const user = await User.findOne({ email: String(email || "").trim().toLowerCase() });
  const ok = user && (await bcrypt.compare(String(password || ""), user.passwordHash));
  if (!ok) throw new BusinessError("Wrong email or password", 401);

  if (["customer", "seller"].includes(accountType) && user.role !== accountType && user.role !== "admin") {
    const right = user.role === "seller" ? "Seller" : "Customer";
    throw new BusinessError("This email belongs to a " + user.role + " account. Choose \"" + right + "\" above and log in again.", 403);
  }
  res.json({ token: makeToken(user), user: publicUser(user) });
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) throw new BusinessError("User not found", 404);
  res.json({ user: publicUser(user) });
});

// PUT /api/auth/profile  { name, phone, address: {street, city, country}, store: {name, description} (sellers) }
router.put("/profile", requireAuth, async (req, res) => {
  const { name, address, phone, store } = req.body || {};
  if (!name || !String(name).trim()) throw new BusinessError("Name is required");
  const user = await User.findById(req.user.id);
  if (!user) throw new BusinessError("User not found", 404);
  user.name = String(name).trim().slice(0, 60);
  user.address = {
    street: String(address?.street || "").trim(),
    city: String(address?.city || "").trim(),
    country: String(address?.country || "Pakistan").trim(),
  };
  if (phone !== undefined) user.phone = String(phone || "").trim().slice(0, 30);
  if (user.role === "seller" && store) {
    const storeName = String(store.name || "").trim();
    if (storeName.length < 2) throw new BusinessError("Please enter your store name");
    user.store = { name: storeName.slice(0, 60), description: String(store.description || "").trim().slice(0, 400) };
  }
  await user.save();
  res.json({ token: makeToken(user), user: publicUser(user) });
});

// PUT /api/auth/password  { current, next }
router.put("/password", requireAuth, passwordLimit, async (req, res) => {
  const { current, next } = req.body || {};
  if (!current || !next) throw new BusinessError("Current and new password are required");
  checkPassword(next);
  const user = await User.findById(req.user.id);
  const ok = user && (await bcrypt.compare(String(current), user.passwordHash));
  if (!ok) throw new BusinessError("Current password is wrong", 401);
  user.passwordHash = await bcrypt.hash(String(next), 10);
  await user.save();
  res.json({ ok: true });
});

// ---------------------------------------------------------------
// Forgot password
// A real shop e-mails the reset link. This project has no e-mail server, so the link is
// printed in the server window and (in demo mode) also shown on the website.
// For a real deployment set DEMO_SHOW_RESET_LINK=false and send the link by e-mail.
// ---------------------------------------------------------------
const sha256 = (text) => crypto.createHash("sha256").update(text).digest("hex");
const forgotLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  key: (req) => String((req.body || {}).email || "").trim().toLowerCase(),
  message: "Too many requests. Please try again in a few minutes.",
});
const forgotIpLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 20, message: "Too many requests. Please try again in a few minutes." });

router.post("/forgot", forgotIpLimit, forgotLimit, async (req, res) => {
  const email = String((req.body || {}).email || "").trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new BusinessError("Please enter a valid email address");

  const message = "If this email is registered, a reset link has been created.";
  const user = await User.findOne({ email });
  if (!user) return res.json({ message });

  const now = Date.now();
  const token = crypto.randomBytes(32).toString("hex");
  await PasswordReset.updateMany({ userId: user._id, used: false }, { $set: { used: true } }); // older links stop working
  await PasswordReset.create({ userId: user._id, tokenHash: sha256(token), expiresAt: new Date(now + 30 * 60 * 1000) });

  const origin = process.env.APP_URL || "http://localhost:" + (process.env.PORT || 5000);
  const link = origin + "/reset-password/" + token;
  console.log("[password reset] link for " + email + ": " + link);

  const showLink = process.env.DEMO_SHOW_RESET_LINK !== "false";
  res.json({ message, ...(showLink ? { demoLink: "/reset-password/" + token } : {}) });
});

router.post("/reset", passwordLimit, async (req, res) => {
  const { token, password } = req.body || {};
  if (!token || !password) throw new BusinessError("Reset link and new password are required");
  checkPassword(password);

  const reset = await PasswordReset.findOne({ tokenHash: sha256(String(token)), used: false, expiresAt: { $gt: new Date() } });
  if (!reset) throw new BusinessError("This reset link is invalid or has expired. Please request a new one.", 400);

  const user = await User.findById(reset.userId);
  if (!user) throw new BusinessError("Account not found", 404);
  user.passwordHash = await bcrypt.hash(String(password), 10);
  await user.save();
  await PasswordReset.updateMany({ userId: user._id }, { $set: { used: true } });
  res.json({ ok: true });
});

module.exports = router;
