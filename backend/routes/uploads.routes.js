// Product photo upload. No extra library is needed: the browser sends the raw image
// file, the server checks that it really is a JPG / PNG / WEBP and saves it in /uploads.
const express = require("express");
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { requireAuth, requireRole } = require("../middleware/auth");
const { BusinessError } = require("../utils/errors");

const router = express.Router();
const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Looks at the first bytes of the file (not at what the browser claims)
function detectType(buf) {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.length > 12 && buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.length > 12 && buf.slice(0, 4).toString() === "RIFF" && buf.slice(8, 12).toString() === "WEBP") return "webp";
  return null;
}

router.post(
  "/",
  requireAuth,
  requireRole("seller", "admin"),
  express.raw({ type: ["image/jpeg", "image/png", "image/webp"], limit: "4mb" }),
  (req, res) => {
    if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
      throw new BusinessError("Please choose a JPG, PNG or WEBP photo (max 4 MB)");
    }
    const ext = detectType(req.body);
    if (!ext) throw new BusinessError("This file is not a valid JPG, PNG or WEBP photo");
    const name = crypto.randomBytes(12).toString("hex") + "." + ext;
    fs.writeFileSync(path.join(UPLOAD_DIR, name), req.body);
    res.status(201).json({ url: "/uploads/" + name });
  }
);

module.exports = router;
module.exports.UPLOAD_DIR = UPLOAD_DIR;
