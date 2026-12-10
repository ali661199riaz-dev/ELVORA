// Small security helpers (no extra libraries needed).

// Basic security headers for every response (the same idea as the "helmet" package).
function securityHeaders(req, res, next) {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "SAMEORIGIN");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
  res.removeHeader("X-Powered-By");
  next();
}

// Limits how often one visitor (IP address) can call a route.
//   rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: "..." })
// Kept in memory: fine for one server. A bigger shop would keep it in Redis.
function rateLimit({ windowMs, max, message, key = (req) => req.ip }) {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, list] of hits) {
      const recent = list.filter((t) => now - t < windowMs);
      if (recent.length) hits.set(k, recent);
      else hits.delete(k);
    }
  }, windowMs).unref();

  return (req, res, next) => {
    const now = Date.now();
    const k = key(req);
    const recent = (hits.get(k) || []).filter((t) => now - t < windowMs);
    if (recent.length >= max) {
      const retry = Math.ceil((windowMs - (now - recent[0])) / 1000);
      res.setHeader("Retry-After", String(retry));
      return res.status(429).json({ error: message || "Too many requests. Please try again later." });
    }
    recent.push(now);
    hits.set(k, recent);
    next();
  };
}

module.exports = { securityHeaders, rateLimit };
