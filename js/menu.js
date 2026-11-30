const cards = Array.from(document.querySelectorAll(".card"));
const search = document.getElementById("search");
const empty = document.getElementById("empty");
const chips = Array.from(document.querySelectorAll(".chip"));
const linesEl = document.getElementById("slip-lines");
const emptySlip = document.getElementById("slip-empty");
const totalWrap = document.getElementById("slip-total");
const totalEl = document.getElementById("total");
const whatsapp = document.getElementById("whatsapp");
const clearBtn = document.getElementById("clear");
const slip = document.getElementById("slip");
const toggle = document.getElementById("slip-toggle");
const toggleCount = document.getElementById("toggle-count");
const toggleTotal = document.getElementById("toggle-total");

const order = new Map();
let activeFilter = "all";

function money(amount) {
  return `$${amount.toFixed(2)}`;
}

function dishFromCard(card) {
  return {
    id: card.dataset.id,
    name: card.dataset.name,
    price: Number(card.dataset.price),
  };
}

function applyFilters() {
  const query = search.value.trim().toLowerCase();
  let shown = 0;
  cards.forEach((card) => {
    const categoryOk = activeFilter === "all" || card.dataset.category === activeFilter;
    const textOk = card.dataset.name.toLowerCase().includes(query);
    const visible = categoryOk && textOk;
    card.hidden = !visible;
    if (visible) shown += 1;
  });
  empty.hidden = shown !== 0;
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    activeFilter = chip.dataset.filter;
    chips.forEach((item) => {
      const on = item === chip;
      item.classList.toggle("is-active", on);
      item.setAttribute("aria-pressed", on ? "true" : "false");
    });
    applyFilters();
  });
});

search.addEventListener("input", applyFilters);

function renderOrder() {
  linesEl.replaceChildren();
  let count = 0;
  let sum = 0;

  order.forEach((item) => {
    count += item.qty;
    sum += item.qty * item.price;
    const li = document.createElement("li");
    const name = document.createElement("span");
    name.className = "line-name";
    name.textContent = item.name;
    const price = document.createElement("span");
    price.className = "line-price";
    price.textContent = money(item.qty * item.price);
    const qty = document.createElement("div");
    qty.className = "qty";
    const minus = document.createElement("button");
    minus.type = "button";
    minus.textContent = "−";
    minus.setAttribute("aria-label", `Remove one ${item.name}`);
    minus.addEventListener("click", () => changeQty(item.id, -1));
    const label = document.createElement("span");
    label.textContent = String(item.qty);
    const plus = document.createElement("button");
    plus.type = "button";
    plus.textContent = "+";
    plus.setAttribute("aria-label", `Add another ${item.name}`);
    plus.addEventListener("click", () => changeQty(item.id, 1));
    qty.append(minus, label, plus);
    li.append(name, price, qty);
    linesEl.append(li);
  });

  const hasItems = count > 0;
  emptySlip.hidden = hasItems;
  totalWrap.hidden = !hasItems;
  whatsapp.hidden = !hasItems;
  clearBtn.hidden = !hasItems;
  toggle.hidden = !hasItems;
  totalEl.textContent = money(sum);
  toggleTotal.textContent = money(sum);
  toggleCount.textContent = count === 1 ? "1 item" : `${count} items`;

  cards.forEach((card) => {
    const button = card.querySelector(".add");
    const inOrder = order.has(card.dataset.id);
    button.classList.toggle("is-in", inOrder);
    button.textContent = inOrder ? "Added" : "Add";
  });

  if (!hasItems) return;

  const lines = ["Salam, I'd like to order from Baloch Kitchen:", ""];
  order.forEach((item) => {
    lines.push(`${item.qty} × ${item.name} — ${money(item.qty * item.price)}`);
  });
  lines.push("", `Total: ${money(sum)}`);
  whatsapp.href = `https://wa.me/13237045490?text=${encodeURIComponent(lines.join("\n"))}`;
}

function changeQty(id, delta) {
  const current = order.get(id);
  if (!current) return;
  const next = current.qty + delta;
  if (next <= 0) order.delete(id);
  else current.qty = next;
  renderOrder();
}

document.getElementById("cards").addEventListener("click", (event) => {
  const button = event.target.closest("[data-add]");
  if (!button) return;
  const card = button.closest(".card");
  const dish = dishFromCard(card);
  const existing = order.get(dish.id);
  if (existing) existing.qty += 1;
  else order.set(dish.id, { ...dish, qty: 1 });
  renderOrder();
  if (window.matchMedia("(max-width: 900px)").matches) {
    slip.classList.add("is-open");
  }
});

clearBtn.addEventListener("click", () => {
  order.clear();
  renderOrder();
});

toggle.addEventListener("click", () => {
  slip.classList.add("is-open");
});

document.getElementById("slip-close").addEventListener("click", () => {
  slip.classList.remove("is-open");
});

document.querySelectorAll(".card img").forEach((img) => {
  img.addEventListener("error", () => {
    img.remove();
  });
});
