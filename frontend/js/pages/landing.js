import "../core/theme.js";
import { apiRequest } from "../api/config.js";

/* ---------- Helpers ---------- */
function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[ch]);
}

function resolveImageSrc(path) {
  const raw = String(path || "").trim();
  if (!raw) return "assets/images/landing/slide-1.jpg";
  if (/^(https?:|data:|\/)/i.test(raw)) return raw;
  return raw.replace(/^(\.\.\/)+/, "");
}

function formatPrice(value) {
  const num = Number(value);
  return Number.isFinite(num) ? `EGP ${num.toLocaleString("en-EG")}` : "";
}

/* ---------- FAQ accordion (one open at a time) ---------- */
const faqItems = document.querySelectorAll(".faq .q");
faqItems.forEach((item) => {
  item.querySelector("button").addEventListener("click", () => {
    const wasOpen = item.classList.contains("open");
    faqItems.forEach((q) => q.classList.remove("open"));
    if (!wasOpen) item.classList.add("open");
  });
});

/* ---------- Testimonials: arrows + dots ---------- */
const dots = [...document.querySelectorAll(".dots i")];
let activeDot = dots.findIndex((d) => d.classList.contains("on"));
function setDot(i) {
  activeDot = (i + dots.length) % dots.length;
  dots.forEach((d, n) => d.classList.toggle("on", n === activeDot));
}
dots.forEach((d, n) => d.addEventListener("click", () => setDot(n)));
document.querySelector("[data-slide-prev]")?.addEventListener("click", () => setDot(activeDot - 1));
document.querySelector("[data-slide-next]")?.addEventListener("click", () => setDot(activeDot + 1));

/* ---------- Service-areas slider (click the side pictures) ---------- */
const slides = [...document.querySelectorAll(".slider img")];
let slideLabels = slides.map(() => "Featured");
// Figma sizes: main 663x467, side pictures keep the same size (left one is 451x317)
const POS = {
  main: { left: 398, top: 3782, width: 663, height: 467 },
  next: { left: 1173, top: 3845, width: 663, height: 467 },
  prev: { left: -344, top: 4010, width: 451, height: 317 },
};
let order = [0, 1, 2]; // [main, next, prev] -> index of image
const nameEl = document.querySelector("[data-slide-name]");

function renderSlider() {
  ["main", "next", "prev"].forEach((key, n) => {
    const img = slides[order[n]];
    if (!img) return;
    Object.entries(POS[key]).forEach(([prop, v]) => (img.style[prop] = v + "px"));
    img.dataset.pos = key;
  });
  if (nameEl) {
    nameEl.textContent = slideLabels[order[0]] || "Featured";
  }
}

function go(dir) {
  order = dir === "next" ? [order[1], order[2], order[0]] : [order[2], order[0], order[1]];
  renderSlider();
}

slides.forEach((img) =>
  img.addEventListener("click", () => {
    if (img.dataset.pos === "next") go("next");
    if (img.dataset.pos === "prev") go("prev");
  })
);
renderSlider();

/* ---------- Populate slider + featured product cards from API ---------- */
const featuredGrid = document.getElementById("featured-products-grid");

function updateSliderFromProducts(products) {
  if (!Array.isArray(products) || products.length === 0) return;

  slides.forEach((img, idx) => {
    const item = products[idx % products.length];
    img.src = resolveImageSrc(item.image);
    img.alt = item.name || "Featured beauty product";
    slideLabels[idx] = item.categoryName || item.category || "Featured";
  });

  renderSlider();
}

function renderFeaturedProducts(products) {
  if (!featuredGrid) return;

  if (!Array.isArray(products) || products.length === 0) {
    featuredGrid.innerHTML = `<p class="fp-state">No featured products are available right now.</p>`;
    if (nameEl) nameEl.textContent = "Collection";
    return;
  }

  const cards = products.slice(0, 4).map((product) => {
    const id = encodeURIComponent(product._id || product.id || "");
    const name = escapeHTML(product.name || "Beauty Product");
    const category = escapeHTML(product.categoryName || product.category || "Beauty");
    const image = escapeHTML(resolveImageSrc(product.image));
    const rating = Number(product.rating) || 0;
    const price = formatPrice(product.price);
    const hasOldPrice = Number(product.oldPrice) > Number(product.price);

    return `
      <article class="fp-card">
        <a class="fp-card__img-wrap" href="pages/product.html?id=${id}" aria-label="View ${name}">
          <img class="fp-card__img" src="${image}" alt="${name}" loading="lazy">
        </a>
        <div class="fp-card__body">
          <span class="fp-card__cat">${category}</span>
          <h3 class="fp-card__title">
            <a href="pages/product.html?id=${id}">${name}</a>
          </h3>
          <div class="fp-card__meta">
            <span><span class="fp-card__stars" aria-hidden="true">&#9733;</span> ${rating.toFixed(1)}</span>
            <div>
              <span class="fp-card__price">${escapeHTML(price)}</span>
              ${hasOldPrice ? `<span class="fp-card__old-price">${escapeHTML(formatPrice(product.oldPrice))}</span>` : ""}
            </div>
          </div>
          <a class="fp-card__btn" href="pages/product.html?id=${id}">View Product</a>
        </div>
      </article>
    `;
  });

  featuredGrid.innerHTML = cards.join("");
}

async function loadFeaturedProducts() {
  if (featuredGrid) {
    featuredGrid.innerHTML = `<p class="fp-state">Loading featured products...</p>`;
  }

  try {
    const response = await apiRequest("/products?featured=true");
    const products = Array.isArray(response)
      ? response
      : Array.isArray(response?.products)
      ? response.products
      : Array.isArray(response?.data)
      ? response.data
      : [];

    updateSliderFromProducts(products);
    renderFeaturedProducts(products);
  } catch (error) {
    console.error("Failed to load featured products:", error);
    if (nameEl) nameEl.textContent = "Collection";
    if (featuredGrid) {
      featuredGrid.innerHTML = `
        <p class="fp-state">
          ${escapeHTML(error.message || "Could not load featured products.")}
          <button class="fp-retry" type="button" data-retry-featured>Retry</button>
        </p>
      `;
      featuredGrid
        .querySelector("[data-retry-featured]")
        ?.addEventListener("click", loadFeaturedProducts);
    }
  }
}

loadFeaturedProducts();

/* ---------- Smooth scroll for the hero arrow ---------- */
document.querySelector(".scroll")?.addEventListener("click", (e) => {
  e.preventDefault();
  document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
});