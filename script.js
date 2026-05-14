/* ============================================================
   WackyThreads — script.js (v2) — All Features
   ============================================================ */

// ── Products ────────────────────────────────────────────────
const products = [
  { name:"Black Oversized Tee",        price:999,  img:"images/tshirt1.png", back:"images/tshirt1back.png" },
  { name:"White Oversized Tee",        price:999,  img:"images/tshirt2.png", back:"images/tshirt2back.png" },
  { name:"Graphic Oversized Tee",      price:1099, img:"images/tshirt1.png", back:"images/tshirt1back.png" },
  { name:"Drop Shoulder Tee",          price:899,  img:"images/tshirt2.png", back:"images/tshirt2back.png" },
  { name:"Heavy Cotton Oversized Tee", price:1199, img:"images/tshirt1.png", back:"images/tshirt1back.png" }
];

// Static stock badge — same for all products
function getStockBadge() {
  return `<span class="stock-badge">Only 3 left!</span>`;
}

function renderProducts() {
  const container = document.getElementById("product-list");
  if (!container) return;
  container.innerHTML = products.map(p => `
    <div class="product">
      ${getStockBadge()}
      <a href="product.html?name=${encodeURIComponent(p.name)}&price=${p.price}&img=${encodeURIComponent(p.img)}&back=${encodeURIComponent(p.back)}">
        <div class="image-container">
          <img src="${p.img}" class="img-front" alt="${p.name}" loading="lazy">
          <img src="${p.back}" class="img-back" alt="${p.name} back" loading="lazy">
        </div>
        <h3>${p.name}</h3>
        <p class="price">₹${p.price}</p>
      </a>
      <button class="quick-add" onclick="event.stopPropagation(); orderOnWhatsApp('${p.name}',${p.price})">Order</button>
    </div>`).join("");
}

// ── Cart ─────────────────────────────────────────────────────
let cart = [];
try { cart = JSON.parse(localStorage.getItem("cart")) || []; } catch(e) { cart = []; }

function saveCart() {
  try { localStorage.setItem("cart", JSON.stringify(cart)); } catch(e) {}
}

function addToCart(name, price) {
  // If called from product page with no args, read from DOM
  if (!name) {
    name  = document.getElementById("product-name")?.innerText?.trim();
    price = parseInt(document.getElementById("product-price")?.innerText?.replace("₹","").trim());
  }
  if (!name || isNaN(price)) return;

  const selectedSize = document.querySelector(".size-btn.selected")?.dataset?.size || null;
  const key = selectedSize ? `${name} (${selectedSize})` : name;

  const existing = cart.find(i => i.name === key);
  if (existing) existing.quantity++;
  else cart.push({ name: key, price, quantity: 1 });

  saveCart();
  updateCartCount();
  showToast("Added to cart ✔");
}

function loadCart() {
  const container = document.getElementById("cart-items");
  const totalEl   = document.getElementById("total");
  const actionsEl = document.getElementById("checkout-actions");
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <p>Your cart is empty.</p>
        <a href="index.html"><button>Continue Shopping</button></a>
      </div>`;
    if (totalEl)   totalEl.innerText = "";
    if (actionsEl) actionsEl.style.display = "none";
    return;
  }

  let total = 0;
  container.innerHTML = cart.map((item, i) => {
    total += item.price * item.quantity;
    return `
      <div class="cart-item">
        <div class="cart-item-info">
          <h3>${item.name}</h3>
          <p>₹${item.price} × ${item.quantity} = ₹${item.price * item.quantity}</p>
        </div>
        <button onclick="removeItem(${i})">Remove</button>
      </div>`;
  }).join("");

  if (totalEl)   totalEl.innerText = "Total: ₹" + total;
  if (actionsEl) actionsEl.style.display = "flex";
}

function removeItem(index) {
  cart.splice(index, 1);
  saveCart();
  updateCartCount();
  loadCart();
}

function updateCartCount() {
  const count = cart.reduce((s, i) => s + i.quantity, 0);
  document.querySelectorAll("#cart-count").forEach(el => el.innerText = count);
}

// ── Product Page ──────────────────────────────────────────────
function loadProduct() {
  const params = new URLSearchParams(window.location.search);
  const name   = params.get("name");
  const price  = params.get("price");
  const img    = params.get("img");
  const back   = params.get("back");
  if (!name) return;

  const nameEl  = document.getElementById("product-name");
  const priceEl = document.getElementById("product-price");
  const mainImg = document.getElementById("product-img-main");
  const stockEl = document.getElementById("stock-text");

  if (nameEl)  nameEl.innerText  = name;
  if (priceEl) priceEl.innerText = "₹" + price;
  if (mainImg) { mainImg.src = img; mainImg.alt = name; }
  document.title = name + " — WackyThreads";

  // Stock indicator — static
  if (stockEl) {
    stockEl.innerText = "⚡ Only 3 left in stock!";
  }

  // Thumbnails: front + back
  const thumbsEl = document.getElementById("gallery-thumbs");
  if (thumbsEl && img) {
    thumbsEl.innerHTML = `
      <img src="${img}" class="active" alt="Front" onclick="switchThumb(this,'${img}')">
      ${back ? `<img src="${back}" alt="Back" onclick="switchThumb(this,'${back}')">` : ""}
    `;
  }

  // Also like — random other products
  renderAlsoLike(name);
}

function switchThumb(el, src) {
  const mainImg = document.getElementById("product-img-main");
  if (mainImg) mainImg.src = src;
  document.querySelectorAll(".gallery-thumbs img").forEach(i => i.classList.remove("active"));
  el.classList.add("active");
}

function renderAlsoLike(currentName) {
  const container = document.getElementById("also-like-grid");
  if (!container) return;
  const others = products.filter(p => p.name !== currentName).slice(0, 4);
  container.innerHTML = others.map(p => `
    <div class="product">
      <a href="product.html?name=${encodeURIComponent(p.name)}&price=${p.price}&img=${encodeURIComponent(p.img)}&back=${encodeURIComponent(p.back)}">
        <div class="image-container">
          <img src="${p.img}" class="img-front" alt="${p.name}" loading="lazy">
          <img src="${p.back}" class="img-back"  alt="${p.name} back" loading="lazy">
        </div>
        <h3>${p.name}</h3>
        <p class="price">₹${p.price}</p>
      </a>
      <button class="quick-add" onclick="event.stopPropagation(); orderOnWhatsApp('${p.name}',${p.price})">Order</button>
    </div>`).join("");
}

// ── Size Selector ─────────────────────────────────────────────
function initSizeSelector() {
  document.querySelectorAll(".size-btn").forEach(btn => {
    if (btn.classList.contains("sold-out")) return;
    btn.addEventListener("click", () => {
      document.querySelectorAll(".size-btn").forEach(b => b.classList.remove("selected"));
      btn.classList.add("selected");
    });
  });
}

// ── Size Guide Modal ──────────────────────────────────────────
function openSizeGuide() {
  const modal = document.getElementById("size-guide-modal");
  if (modal) modal.classList.add("open");
}
function closeSizeGuide() {
  const modal = document.getElementById("size-guide-modal");
  if (modal) modal.classList.remove("open");
}
document.addEventListener("keydown", e => { if (e.key === "Escape") closeSizeGuide(); });

// ── WhatsApp ──────────────────────────────────────────────────
function orderOnWhatsApp(name, price) {
  const size = document.querySelector(".size-btn.selected")?.dataset?.size || null;
  const sizeText = size ? `\nSize: ${size}` : "";
  const msg = `Hello WackyThreads 👋\n\nI want to order:\n\nProduct: ${name}${sizeText}\nPrice: ₹${price}\n\nPlease share payment and delivery details. 🙏`;
  window.open(`https://wa.me/919074321767?text=${encodeURIComponent(msg)}`, "_blank");
}

function checkoutWhatsApp() {
  if (!cart.length) return;
  const items = cart.map(i => `• ${i.name} × ${i.quantity} = ₹${i.price * i.quantity}`).join("\n");
  const total = cart.reduce((s,i) => s + i.price * i.quantity, 0);
  const msg = `Hello WackyThreads 👋\n\nI'd like to place an order:\n\n${items}\n\nTotal: ₹${total}\n\nPlease share payment and delivery details. 🙏`;
  window.open(`https://wa.me/919074321767?text=${encodeURIComponent(msg)}`, "_blank");
}

// ── Toast ─────────────────────────────────────────────────────
function showToast(msg = "Done!") {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerText = msg;
  toast.classList.add("show");
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.remove("show"), 2400);
}

// ── Navbar scroll hide/show ───────────────────────────────────
const navbar = document.querySelector("nav");
let lastScroll = 0;
window.addEventListener("scroll", () => {
  const cur = window.scrollY;
  if (navbar) {
    navbar.classList.toggle("hide", cur > lastScroll && cur > 80);
    navbar.classList.toggle("scrolled", cur > 30);
  }
  lastScroll = cur < 0 ? 0 : cur;
}, { passive: true });

// ── Mobile hamburger ──────────────────────────────────────────
const toggle  = document.querySelector(".menu-toggle");
const navMenu = document.querySelector("nav ul");
if (toggle && navMenu) {
  toggle.addEventListener("click", () => {
    const open = navMenu.classList.toggle("open");
    toggle.classList.toggle("open", open);
    toggle.setAttribute("aria-expanded", open);
    document.body.style.overflow = open ? "hidden" : "";
  });
  navMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("open");
      toggle.classList.remove("open");
      document.body.style.overflow = "";
    });
  });
}

// ── Fade-in on scroll ─────────────────────────────────────────
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("animate"); observer.unobserve(e.target); }
  });
}, { threshold: 0.1 });

document.querySelectorAll(".product, .collection-card, .review-card, .about-content p").forEach(el => {
  observer.observe(el);
});

// ── Init ──────────────────────────────────────────────────────
renderProducts();
loadProduct();
loadCart();
updateCartCount();
initSizeSelector();
