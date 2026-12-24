const test = require("node:test");
const assert = require("node:assert");
const { setQuantity, totals } = require("../cart.js");

test("monthly plan gets 10% off and delivery is charged under the limit", () => {
  const cart = setQuantity([], "coffee", "monthly", 1);
  assert.deepEqual(totals(cart), { subtotal: 40500, saved: 4500, delivery: 4000, total: 44500 });
});

test("delivery is free above the limit", () => {
  assert.equal(totals(setQuantity([], "coffee", "once", 2)).delivery, 0);
});

test("quantity is capped and zero removes the line", () => {
  const cart = setQuantity([], "tea", "once", 50);
  assert.equal(cart[0].quantity, 10);
  assert.deepEqual(setQuantity(cart, "tea", "once", 0), []);
});
