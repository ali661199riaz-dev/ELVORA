// The "orders" collection has a MongoDB $jsonSchema validator (database-level rule).
// When new payment methods are added (JazzCash, Easypaisa), the rule must allow them too.
// This updates ONLY the paymentMethod list and leaves the rest of the rule as it is.
const mongoose = require("mongoose");
const { PAYMENT_METHODS } = require("../models");

async function ensureOrderValidator() {
  const db = mongoose.connection.db;
  const [info] = await db.listCollections({ name: "orders" }).toArray();
  const schema = info && info.options && info.options.validator && info.options.validator.$jsonSchema;
  if (!schema || !schema.properties || !schema.properties.paymentMethod) return; // no rule on this database
  const current = schema.properties.paymentMethod.enum || [];
  if (PAYMENT_METHODS.every((m) => current.includes(m))) return;
  schema.properties.paymentMethod.enum = PAYMENT_METHODS;
  await db.command({ collMod: "orders", validator: { $jsonSchema: schema } });
  console.log("Orders validator updated: payment methods =", PAYMENT_METHODS.join(", "));
}

module.exports = { ensureOrderValidator };
