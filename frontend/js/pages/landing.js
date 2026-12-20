import "../core/theme.js";
import { renderNavbar } from "../components/navbar.js";
import { renderFooter } from "../components/footer.js";
import { apiRequest } from "../api/config.js";

/* ---------- Shared Navbar & Footer ---------- */
const navbarContainer = document.getElementById("navbar");
const footerContainer = document.getElementById("footer");

renderNavbar(navbarContainer, "");
renderFooter(footerContainer, "");

navbarContainer
  ?.querySelector('.navbar-links a[href$="index.html"]')
  ?.setAttribute("aria-current", "page");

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

/* ---------- FAQ accordion (one open at a time) ---------- */
const faqItems = document.querySelectorAll(".faq .q");
faqItems.forEach((item) => {
  const btn = item.querySelector("button");
  if (!btn) return;
  btn.addEventListener("click", () => {
    const wasOpen = item.classList.contains("open");
    faqItems.forEach((q) => {
      q.classList.remove("open");
      q.querySelector("button")?.setAttribute("aria-expanded", "false");
    });
    if (!wasOpen) {
      item.classList.add("open");
      btn.setAttribute("aria-expanded", "true");
    }
  });
});

/* ---------- Testimonials slider: arrows + dots ---------- */
const TESTIMONIAL_PAGES = [
  [
    {
      name: "Nourhan",
      meta: "Verified Buyer",
      reviews: "19 reviews",
      date: "2 months ago",
      avatar: "assets/images/landing/avatar-1.jpg",
      text: "My hair feels so much softer after using the Repair Hair Mask, and the scent lasts all day."
    },
    {
      name: "Salma",
      meta: "Verified Buyer",
      reviews: "34 reviews",
      date: "3 months ago",
      avatar: "assets/images/landing/avatar-2.jpg",
      text: "Fast delivery to Cairo and authentic skincare products. The daily sunscreen leaves zero white cast."
    }
  ],
  [
    {
      name: "Yasmine",
      meta: "Verified Buyer",
      reviews: "15 reviews",
      date: "4 months ago",
      avatar: "assets/images/landing/avatar-2.jpg",
      text: "The Coffee Body Scrub and Shea Body Butter left my skin glowing. Definitely ordering again."
    },
    {
      name: "Hana",
      meta: "Verified Buyer",
      reviews: "41 reviews",
      date: "5 months ago",
      avatar: "assets/images/landing/avatar-1.jpg",
      text: "Customer support helped me pick the right cleanser for sensitive skin and it worked wonders."
    }
  ],
  [
    {
      name: "Sara",
      meta: "Verified Buyer",
      reviews: "27 reviews",
      date: "6 months ago",
      avatar: "assets/images/landing/avatar-1.jpg",
      text: "The serum is amazing, my skin feels soft and fresh all day, and the delivery was faster than I expected."
    },
    {
      name: "Mariam",
      meta: "Verified Buyer",
      reviews: "27 reviews",
      date: "6 months ago",
      avatar: "assets/images/landing/avatar-2.jpg",
      text: "The attention to detail in the packaging and the quality of the lipstick made me order again right away."
    }
  ],
  [
    {
      name: "Farida",
      meta: "Verified Buyer",
      reviews: "22 reviews",
      date: "1 month ago",
      avatar: "assets/images/landing/avatar-1.jpg",
      text: "Great prices and original brands. My gift box arrived neatly wrapped right on time."
    },
    {
      name: "Laila",
      meta: "Verified Buyer",
      reviews: "31 reviews",
      date: "3 weeks ago",
      avatar: "assets/images/landing/avatar-2.jpg",
      text: "The Gentle Foaming Cleanser and moisturizer routine completely transformed my skin texture."
    }
  ]
];

const testimonialCards = [...document.querySelectorAll(".testi-card")];
const dotButtons = [...document.querySelectorAll(".dots button")];
const dots = [...document.querySelectorAll(".dots i")];
let activeDot = dots.findIndex((d) => d.classList.contains("on"));
if (activeDot < 0) activeDot = 2;

function renderTestimonialPage(index) {
  const page = TESTIMONIAL_PAGES[index % TESTIMONIAL_PAGES.length];
  testimonialCards.forEach((card, i) => {
    const item = page[i];
    if (!item) return;
    const img = card.querySelector("img");
    const title = card.querySelector("h4");
    const meta = card.querySelector(".g");
    const reviews = card.querySelector(".r");
    const date = card.querySelector(".d");
    const quote = card.querySelector("p");
    if (img) {
      img.src = item.avatar;
      img.alt = item.name;
    }
    if (title) title.textContent = item.name;
    if (meta) meta.textContent = item.meta;
    if (reviews) reviews.textContent = item.reviews;
    if (date) date.textContent = item.date;
    if (quote) quote.textContent = item.text;
  });
}

function setDot(i) {
  activeDot = (i + dots.length) % dots.length;
  dots.forEach((d, n) => d.classList.toggle("on", n === activeDot));
  renderTestimonialPage(activeDot);
}

dotButtons.forEach((btn, n) => btn.addEventListener("click", () => setDot(n)));
document.querySelector("[data-slide-prev]")?.addEventListener("click", () => setDot(activeDot - 1));
document.querySelector("[data-slide-next]")?.addEventListener("click", () => setDot(activeDot + 1));

/* ---------- Featured Picks slider (arrows + click sides to slide, center to open product) ---------- */
const slides = [...document.querySelectorAll(".slider-stage img")];
let slideLabels = slides.map(() => "Featured");
let slideLinks = slides.map(() => "pages/shop.html");
let order = [0, 1, 2]; // [main, next, prev] -> index of image
const nameEl = document.querySelector("[data-slide-name]");
const linkEl = document.querySelector("[data-slide-link]");

function renderSlider() {
  ["main", "next", "prev"].forEach((key, n) => {
    const img = slides[order[n]];
    if (!img) return;
    img.dataset.pos = key;
  });
  if (nameEl) {
    nameEl.textContent = slideLabels[order[0]] || "Featured";
  }
  if (linkEl) {
    linkEl.href = slideLinks[order[0]] || "pages/shop.html";
  }
}

function go(dir) {
  order = dir === "next" ? [order[1], order[2], order[0]] : [order[2], order[0], order[1]];
  renderSlider();
}

slides.forEach((img, idx) =>
  img.addEventListener("click", () => {
    if (img.dataset.pos === "next") go("next");
    else if (img.dataset.pos === "prev") go("prev");
    else if (img.dataset.pos === "main") {
      window.location.href = slideLinks[idx] || "pages/shop.html";
    }
  })
);
document.querySelector("[data-picks-prev]")?.addEventListener("click", () => go("prev"));
document.querySelector("[data-picks-next]")?.addEventListener("click", () => go("next"));
renderSlider();

/* ---------- Populate 4 showcase cards + slider from API ---------- */
const featuredCardsSection = document.getElementById("featured-cards");

function pickShowcaseProducts(products) {
  if (!Array.isArray(products) || products.length === 0) return [];
  const categories = ["skincare", "makeup", "haircare", "bodycare"];
  const picked = [];
  const usedIds = new Set();

  for (const cat of categories) {
    const match = products.find(
      (p) => String(p.category || "").toLowerCase() === cat && !usedIds.has(String(p._id || p.id))
    );
    if (match) {
      picked.push(match);
      usedIds.add(String(match._id || match.id));
    }
  }

  for (const p of products) {
    if (picked.length >= 4) break;
    const pid = String(p._id || p.id);
    if (!usedIds.has(pid)) {
      picked.push(p);
      usedIds.add(pid);
    }
  }

  return picked.slice(0, 4);
}

function updateSliderFromProducts(products) {
  if (!Array.isArray(products) || products.length === 0) return;

  const picked = pickShowcaseProducts(products);
  slides.forEach((img, idx) => {
    const item = picked[idx % picked.length];
    const id = encodeURIComponent(item._id || item.id || "");
    img.src = resolveImageSrc(item.image);
    img.alt = item.name || "Featured beauty product";
    slideLabels[idx] = item.categoryName || item.category || "Featured";
    slideLinks[idx] = id ? `pages/product.html?id=${id}` : "pages/shop.html";
  });

  renderSlider();
}

function renderFeaturedCards(products) {
  if (!featuredCardsSection) return;

  const items = pickShowcaseProducts(products);
  if (items.length === 0) {
    featuredCardsSection.innerHTML = `<p class="fp-state">No featured products are available right now.</p>`;
    if (nameEl) nameEl.textContent = "Collection";
    return;
  }

  featuredCardsSection.innerHTML = items.map((product) => {
    const id = encodeURIComponent(product._id || product.id || "");
    const name = escapeHTML(product.name || "Beauty Product");
    const category = escapeHTML(product.categoryName || product.category || "Beauty");
    const image = escapeHTML(resolveImageSrc(product.image));
    const price = Number.isFinite(Number(product.price)) ? `EGP ${Number(product.price)}` : "";
    return `
      <a class="pic" href="pages/product.html?id=${id}">
        <div class="pic__media">
          <img src="${image}" width="320" height="400" alt="${name}">
          <span class="pic__cat">${category}</span>
        </div>
        <div class="pic__body">
          <h3 class="pic__title">${name}</h3>
          <div class="pic__meta">
            ${price ? `<span class="pic__price">${price}</span>` : ""}
            <span class="pic__cta">View details &rarr;</span>
          </div>
        </div>
      </a>
    `;
  }).join("");
}

async function loadFeaturedProducts() {
  if (featuredCardsSection) {
    featuredCardsSection.innerHTML = `<p class="fp-state">Loading featured products...</p>`;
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
    renderFeaturedCards(products);
  } catch (error) {
    console.error("Failed to load featured products:", error);
    if (nameEl) nameEl.textContent = "Collection";
    if (featuredCardsSection) {
      featuredCardsSection.innerHTML = `
        <p class="fp-state">
          <span>${escapeHTML(error.message || "Could not load featured products.")}</span>
          <button class="btn btn-primary" type="button" data-retry-featured>Retry</button>
        </p>
      `;
      featuredCardsSection
        .querySelector("[data-retry-featured]")
        ?.addEventListener("click", loadFeaturedProducts);
    }
  }
}

loadFeaturedProducts();

/* ---------- Smooth scroll for the hero arrow ---------- */
document.querySelector(".landing-scroll")?.addEventListener("click", (e) => {
  e.preventDefault();
  document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
});
