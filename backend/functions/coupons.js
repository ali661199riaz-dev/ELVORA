// ---------------------------------------------------------------
// FUNCTION (MongoDB style): how much discount does a coupon give?
// Used by the checkout procedure and by the "apply coupon" button.
// ---------------------------------------------------------------
const { BusinessError } = require("../utils/errors");

function couponDiscount(coupon, subtotal) {
  let d = coupon.type === "percent" ? Math.round((subtotal * coupon.value) / 100) : coupon.value;
  if (coupon.type === "percent" && coupon.maxDiscount > 0) d = Math.min(d, coupon.maxDiscount);
  return Math.max(0, Math.min(d, subtotal - 1)); // never make the order free
}

// Throws a clear message when the coupon cannot be used
function checkCoupon(coupon, subtotal, alreadyUsed) {
  if (!coupon || !coupon.active) throw new BusinessError("This coupon code is not valid", 400);
  if (coupon.expiresAt && coupon.expiresAt < new Date()) throw new BusinessError("This coupon has expired", 400);
  if (subtotal < coupon.minOrder) {
    throw new BusinessError("This coupon needs a minimum order of Rs. " + coupon.minOrder.toLocaleString("en-PK"), 400);
  }
  if (alreadyUsed) throw new BusinessError("You have already used this coupon", 409);
}

module.exports = { couponDiscount, checkCoupon };
