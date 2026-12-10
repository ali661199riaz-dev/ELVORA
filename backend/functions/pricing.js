// ---------------------------------------------------------------
// USER-DEFINED FUNCTIONS
// MongoDB has no CREATE FUNCTION like SQL. Two ways are used here:
//   1. Normal JavaScript functions (used by the backend procedures)
//   2. A server-side $function (runs INSIDE MongoDB, used in an aggregation)
// ---------------------------------------------------------------

// Price after discount, rounded to a whole rupee
function finalPrice(price, discount = 0) {
  return Math.round(price * (1 - (discount || 0) / 100));
}

// Total of an order = sum of qty * price of every item
function orderTotal(items) {
  return items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

// Same logic as finalPrice(), but written as a string so MongoDB can run it
// on the server inside an aggregation pipeline ($function operator).
const FINAL_PRICE_FUNCTION = {
  $function: {
    body: "function (price, discount) { return Math.round(price * (1 - (discount || 0) / 100)); }",
    args: ["$price", "$discount"],
    lang: "js",
  },
};

module.exports = { finalPrice, orderTotal, FINAL_PRICE_FUNCTION };
