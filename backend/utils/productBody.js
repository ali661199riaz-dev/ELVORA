const { BusinessError } = require("./errors");

// Reads and checks the product form (used by the seller and the admin)
function readProductBody(body) {
  const data = {
    title: String(body.title || "").trim(),
    category: String(body.category || "").trim(),
    brand: String(body.brand || "").trim(),
    price: Number(body.price),
    discount: Number(body.discount || 0),
  };
  if (!data.title || !data.category) throw new BusinessError("Title and category are required");
  if (!(data.price > 0)) throw new BusinessError("Price must be more than 0");
  if (data.discount < 0 || data.discount > 100) throw new BusinessError("Discount must be between 0 and 100");

  if (body.attributes && typeof body.attributes === "object" && !Array.isArray(body.attributes)) {
    const attrs = {};
    for (const [k, v] of Object.entries(body.attributes).slice(0, 20)) {
      const key = String(k).trim().slice(0, 40);
      if (key && !key.startsWith("$") && !key.includes(".")) attrs[key] = String(v).slice(0, 600);
    }
    data.attributes = attrs;
  }
  if (Array.isArray(body.images)) {
    // only photos from this website's upload folder or normal web links
    data.images = body.images
      .filter((i) => typeof i === "string" && (i.startsWith("/uploads/") || i.startsWith("/images/") || /^https?:\/\//.test(i)))
      .slice(0, 5);
  }
  return data;
}

module.exports = { readProductBody };
