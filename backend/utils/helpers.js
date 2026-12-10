const mongoose = require("mongoose");
const { BusinessError } = require("./errors");

function escapeRegex(text) {
  return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function toObjectId(id, label = "id") {
  if (!mongoose.isValidObjectId(id)) throw new BusinessError("Invalid " + label, 400);
  return new mongoose.Types.ObjectId(id);
}

function pageParams(query, defaultLimit = 12, maxLimit = 50) {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || defaultLimit, 1), maxLimit);
  return { page, limit, skip: (page - 1) * limit };
}

// Tiny in-memory cache so heavy admin reports are not recomputed on every click
const store = new Map();
async function cached(key, ttlMs, fn) {
  const hit = store.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value;
  const value = await fn();
  store.set(key, { at: Date.now(), value });
  return value;
}
function clearCache() {
  store.clear();
}

module.exports = { escapeRegex, toObjectId, pageParams, cached, clearCache };
