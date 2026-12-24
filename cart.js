// Cart rules. All amounts are in paise to avoid rounding errors.
const PRODUCTS = [
  { id: "coffee", name: "Coffee Beans 500g", category: "Beverages", price: 45000, icon: "☕" },
  { id: "tea", name: "Green Tea Box", category: "Beverages", price: 22000, icon: "🍵" },
  { id: "honey", name: "Raw Honey 250g", category: "Pantry", price: 18000, icon: "🍯" },
  { id: "oats", name: "Rolled Oats 1kg", category: "Pantry", price: 19900, icon: "🥣" },
  { id: "nuts", name: "Mixed Nuts 200g", category: "Snacks", price: 29900, icon: "🥜" },
  { id: "choco", name: "Dark Chocolate", category: "Snacks", price: 15000, icon: "🍫" },
];
const FREE_DELIVERY = 49900;
const DELIVERY_FEE = 4000;
const SUBSCRIBE_DISCOUNT = 10; // percent

function unitPrice(product, plan) {
  return plan === "monthly" ? Math.round(product.price * (100 - SUBSCRIBE_DISCOUNT) / 100) : product.price;
}

// Returns a new cart. A quantity of 0 or less removes the line.
function setQuantity(cart, id, plan, quantity) {
  const rest = cart.filter((line) => !(line.id === id && line.plan === plan));
  if (quantity <= 0) return rest;
  const line = { id, plan, quantity: Math.min(quantity, 10) };
  const index = cart.findIndex((l) => l.id === id && l.plan === plan);
  rest.splice(index < 0 ? rest.length : index, 0, line);
  return rest;
}

function totals(cart) {
  let subtotal = 0;
  let saved = 0;
  for (const line of cart) {
    const product = PRODUCTS.find((p) => p.id === line.id);
    subtotal += unitPrice(product, line.plan) * line.quantity;
    saved += (product.price - unitPrice(product, line.plan)) * line.quantity;
  }
  const delivery = subtotal === 0 || subtotal >= FREE_DELIVERY ? 0 : DELIVERY_FEE;
  return { subtotal, saved, delivery, total: subtotal + delivery };
}

if (typeof module !== "undefined") {
  module.exports = { PRODUCTS, FREE_DELIVERY, unitPrice, setQuantity, totals };
}
