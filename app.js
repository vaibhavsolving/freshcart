const $ = (id) => document.getElementById(id);
const money = (paise) => `₹${(paise / 100).toFixed(2)}`;
let cart = loadCart();

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("cart")) || [];
    return saved.filter((l) => PRODUCTS.some((p) => p.id === l.id));
  } catch {
    return [];
  }
}

function element(tag, text = "", className = "") {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
}

function update(id, plan, quantity) {
  cart = setQuantity(cart, id, plan, quantity);
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch { /* private mode */ }
  $("status").textContent = "";
  renderCart();
}

const quantityOf = (id, plan) => cart.find((l) => l.id === id && l.plan === plan)?.quantity ?? 0;

function productCard(product) {
  const card = element("article", "", "card");
  const select = element("select");
  select.setAttribute("aria-label", `Purchase option for ${product.name}`);
  select.append(new Option("One-time", "once"), new Option("Monthly, save 10%", "monthly"));
  const price = element("strong", money(product.price));
  select.onchange = () => { price.textContent = money(unitPrice(product, select.value)); };
  const add = element("button", "Add to cart");
  add.type = "button";
  add.onclick = () => {
    update(product.id, select.value, quantityOf(product.id, select.value) + 1);
    add.textContent = "Added ✓";
    setTimeout(() => { add.textContent = "Add to cart"; }, 800);
  };
  card.append(element("div", product.icon, "icon"), element("h3", product.name), price, select, add);
  return card;
}

function renderProducts() {
  const text = $("search").value.trim().toLowerCase();
  const category = $("category").value;
  const matches = PRODUCTS.filter((p) =>
    p.name.toLowerCase().includes(text) && (!category || p.category === category));
  $("products").replaceChildren(...(matches.length ? matches.map(productCard) : [element("p", "No products found.")]));
}

function renderCart() {
  const rows = cart.map((line) => {
    const product = PRODUCTS.find((p) => p.id === line.id);
    const row = element("div", "", "line");
    row.append(element("span", `${product.name} (${line.plan === "monthly" ? "monthly" : "one-time"})`));
    for (const [label, change] of [["−", -1], ["+", 1]]) {
      const button = element("button", label);
      button.type = "button";
      button.setAttribute("aria-label", `${change > 0 ? "Increase" : "Decrease"} ${product.name}`);
      button.onclick = () => update(line.id, line.plan, line.quantity + change);
      row.append(button);
      if (change < 0) row.append(element("b", String(line.quantity)));
    }
    return row;
  });
  const t = totals(cart);
  $("items").replaceChildren(...(rows.length ? rows : [element("p", "Your cart is empty.")]));
  $("count").textContent = cart.reduce((sum, l) => sum + l.quantity, 0);
  $("delivery-bar").value = Math.min(t.subtotal / FREE_DELIVERY, 1);
  $("delivery-note").textContent = t.subtotal >= FREE_DELIVERY
    ? "You have free delivery!"
    : `Add ${money(FREE_DELIVERY - t.subtotal)} more for free delivery`;
  $("totals").textContent =
    `Subtotal ${money(t.subtotal)} · Delivery ${money(t.delivery)} · Total ${money(t.total)}` +
    (t.saved ? ` · You save ${money(t.saved)}` : "");
  $("checkout").disabled = cart.length === 0;
}

for (const name of new Set(PRODUCTS.map((p) => p.category))) $("category").append(new Option(name));
$("search").oninput = renderProducts;
$("category").onchange = renderProducts;
$("open-cart").onclick = () => $("cart").showModal();
$("close-cart").onclick = () => $("cart").close();
$("checkout").onclick = () => {
  cart = [];
  try { localStorage.removeItem("cart"); } catch { /* private mode */ }
  renderCart();
  $("status").textContent = "Demo order placed. No payment was taken.";
};
renderProducts();
renderCart();
