const express = require("express");
const { ContactMessage } = require("../models");
const { BusinessError } = require("../utils/errors");
const { rateLimit } = require("../middleware/security");

const router = express.Router();
const contactLimit = rateLimit({ windowMs: 60 * 60 * 1000, max: 5, message: "You have sent several messages. Please wait a while before sending another." });

// POST /api/contact  { name, email, subject, message } : anybody can send a message
router.post("/", contactLimit, async (req, res) => {
  const { name, email, subject, message } = req.body || {};
  if (!name || !email || !message) throw new BusinessError("Name, email and message are required");
  if (!/^\S+@\S+\.\S+$/.test(String(email))) throw new BusinessError("Please enter a valid email");
  if (String(message).trim().length < 10) throw new BusinessError("Message is too short (at least 10 letters)");
  await ContactMessage.create({ name, email, subject, message });
  res.status(201).json({ ok: true });
});

module.exports = router;
