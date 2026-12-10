const jwt = require("jsonwebtoken");

// Checks the token that the website sends with every request
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: "Please log in first" });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, role, name }
    next();
  } catch (e) {
    res.status(401).json({ error: "Your session has expired. Please log in again" });
  }
}

// Allows only some roles, e.g. requireRole("seller") or requireRole("admin")
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ error: "You are not allowed to do this" });
    }
    next();
  };
}

module.exports = { requireAuth, requireRole };
