// The shop's standard coupons. The welcome pop-up and the announcement bar advertise WELCOME10,
// so the server makes sure these exist every time it starts (only missing ones are added;
// coupons an admin changed are left alone).
const { Coupon } = require("../models");

function defaultCoupons() {
  const inDays = (n) => new Date(Date.now() + n * 86400000);
  return [
    { code: "WELCOME10", type: "percent", value: 10, minOrder: 1000, maxDiscount: 2000, expiresAt: inDays(365), description: "10% off your order (max Rs. 2,000)" },
    { code: "SAVE500", type: "fixed", value: 500, minOrder: 5000, expiresAt: inDays(365), description: "Rs. 500 off on orders above Rs. 5,000" },
    { code: "ELVORA20", type: "percent", value: 20, minOrder: 10000, maxDiscount: 5000, expiresAt: inDays(120), description: "20% off on orders above Rs. 10,000" },
    { code: "OLD2020", type: "percent", value: 50, minOrder: 0, expiresAt: inDays(-30), description: "Expired coupon (for testing)" },
  ];
}

async function ensureDefaultCoupons() {
  const existing = new Set((await Coupon.find({}).select("code").lean()).map((c) => c.code));
  const missing = defaultCoupons().filter((c) => !existing.has(c.code));
  if (missing.length) {
    await Coupon.insertMany(missing);
    console.log("[coupons] Added missing coupons: " + missing.map((c) => c.code).join(", "));
  }
}

module.exports = { defaultCoupons, ensureDefaultCoupons };
