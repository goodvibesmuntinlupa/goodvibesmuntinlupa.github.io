/* =========================================================
   GoodVibes Muntinlupa — site script
   ---------------------------------------------------------
   HOW TO EDIT YOUR PRODUCTS
   Each line in PRODUCTS below is one item. To add a product,
   copy a line, paste it, and change the details.
     name     – product name
     category – "tees" or "hoodies" (must match a filter button in shop.html)
     details  – short description shown under the name
     price    – number in pesos, e.g. 450. Use null to show "Message for price".
     color    – shirt color for the drawing, only used when there is no photo
     image    – path to a real photo, e.g. "assets/products/black-tee.jpg"
                Leave it as "" to show a shirt drawing instead.
     backImage – optional second photo (e.g. the back), shown on hover / tap
     tag      – optional small label like "NEW" or "BESTSELLER"
     featured – true to also show it on the Home page
   ========================================================= */
const PRODUCTS = [
  { name: "Good Vibes | First Drop", category: "tees",    details: "White · Peace sign front, bubble logo back", price: 550,  color: "#f2efed", image: "assets/products/goodvibes-first-drop-tee-front.jpg", backImage: "assets/products/goodvibes-first-drop-tee-back.jpg", tag: "OFFICIAL", featured: true },
  { name: "Good Vibes Official Hoodie", category: "hoodies", details: "Forest green · Embroidered script logo",     price: 1150, color: "#2f5d3a", image: "assets/products/goodvibes-official-hoodie-green.jpg",  backImage: "", tag: "OFFICIAL", featured: true },
  { name: "Good Vibes Official Hoodie", category: "hoodies", details: "Maroon · Embroidered script logo",           price: 1150, color: "#9e2a2b", image: "assets/products/goodvibes-official-hoodie-maroon.jpg", backImage: "", tag: "NEW",      featured: true },
];

// Your Facebook Messenger link. Customers tap "Order" and it opens a chat with your page.
const MESSENGER_URL = "https://m.me/goodvibesmuntinlupa";

/* ---------- You usually don't need to edit below this line ---------- */

function teeDrawing(color) {
  // A simple T-shirt shape with a small "GV" print in the middle
  const light = isLight(color);
  const print = light ? "#7f7372" : "#a99d9b";
  return `
    <svg viewBox="0 0 200 200" aria-hidden="true">
      <path d="M62 28 L84 20 Q100 34 116 20 L138 28 L176 52 L160 84 L142 76 L142 178 L58 178 L58 76 L40 84 L24 52 Z"
            fill="${color}" stroke="${light ? "#cfc8c4" : "#2e2b2b"}" stroke-width="2" stroke-linejoin="round"/>
      <path d="M84 20 Q100 40 116 20" fill="none" stroke="${light ? "#cfc8c4" : "#3a3636"}" stroke-width="3"/>
      <text x="100" y="112" text-anchor="middle" font-family="Josefin Sans, sans-serif" font-weight="300"
            font-size="38" fill="${print}">GV</text>
    </svg>`;
}

function isLight(hex) {
  const c = hex.replace("#", "");
  if (c.length !== 6) return false;
  const r = parseInt(c.slice(0, 2), 16), g = parseInt(c.slice(2, 4), 16), b = parseInt(c.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 150;
}

function productCard(p) {
  const picture = p.image
    ? `<img src="${p.image}" alt="${p.name}, front" loading="lazy">` +
      (p.backImage
        ? `<img class="back" src="${p.backImage}" alt="${p.name}, back" loading="lazy"><span class="view-hint">Tap to see back</span>`
        : "")
    : teeDrawing(p.color);
  return `
    <article class="product-card">
      <div class="product-image">
        ${p.tag ? `<span class="tag">${p.tag}</span>` : ""}
        ${picture}
      </div>
      <div class="product-info">
        <h3>${p.name}</h3>
        <div class="meta">${p.details || "Unisex"}</div>
        <div class="row">
          <span class="price">${p.price == null ? "Message for price" : "₱" + p.price.toLocaleString()}</span>
          <a class="order-link" href="${MESSENGER_URL}" target="_blank" rel="noopener">Order ✌</a>
        </div>
      </div>
    </article>`;
}

function renderGrid(el, items) {
  el.innerHTML = items.length
    ? items.map(productCard).join("")
    : `<p style="color:var(--muted)">No items here yet — check back soon!</p>`;
}

// Home page: featured products
const featuredGrid = document.querySelector("#featured-grid");
if (featuredGrid) renderGrid(featuredGrid, PRODUCTS.filter(p => p.featured));

// Shop page: all products + filter buttons
const shopGrid = document.querySelector("#shop-grid");
if (shopGrid) {
  renderGrid(shopGrid, PRODUCTS);
  document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      const f = btn.dataset.filter;
      renderGrid(shopGrid, f === "all" ? PRODUCTS : PRODUCTS.filter(p => p.category === f));
    });
  });
}

// Tap a product photo to flip between front and back
document.addEventListener("click", e => {
  const box = e.target.closest(".product-image");
  if (!box || !box.querySelector("img.back")) return;
  const showing = box.classList.toggle("show-back");
  const hint = box.querySelector(".view-hint");
  if (hint) hint.textContent = showing ? "Tap to see front" : "Tap to see back";
});

// Phone menu button
const toggle = document.querySelector(".menu-toggle");
const links = document.querySelector(".nav-links");
if (toggle && links) {
  toggle.addEventListener("click", () => {
    const open = links.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
}

// Messenger links everywhere use the one URL above
document.querySelectorAll("[data-messenger]").forEach(a => (a.href = MESSENGER_URL));

// Facebook feed: size it to fit the screen (Facebook draws it at a fixed width)
const fbFrame = document.querySelector(".fb-feed iframe");
if (fbFrame) {
  const w = Math.max(180, Math.min(500, Math.floor(fbFrame.parentElement.clientWidth)));
  fbFrame.width = w;
  fbFrame.src = fbFrame.src.replace(/width=\d+/, "width=" + w);
}

// Opening hours (Philippine time). 0 = Sunday ... 6 = Saturday. null = closed.
// Times are 24-hour: 13 = 1 PM, 18 = 6 PM, 22 = 10 PM.
const HOURS = { 0: null, 1: [13, 18], 2: [13, 18], 3: [13, 18], 4: [13, 18], 5: [13, 22], 6: [13, 22] };

const statusEl = document.querySelector("#open-status");
if (statusEl) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Manila", weekday: "short", hour: "numeric", minute: "numeric", hour12: false })
    .formatToParts(new Date());
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(parts.find(p => p.type === "weekday").value);
  const hour = Number(parts.find(p => p.type === "hour").value) % 24 + Number(parts.find(p => p.type === "minute").value) / 60;
  const today = HOURS[day];
  const open = today && hour >= today[0] && hour < today[1];
  statusEl.textContent = open ? "OPEN NOW" : "CLOSED NOW";
  statusEl.className = "open-status " + (open ? "open" : "closed");
  const row = document.querySelector(`.hours tr[data-day="${day}"]`);
  if (row) row.classList.add("today");
}

// Footer year
document.querySelectorAll(".year").forEach(el => (el.textContent = new Date().getFullYear()));
